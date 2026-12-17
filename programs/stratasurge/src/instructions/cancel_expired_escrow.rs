use anchor_lang::prelude::*;
use anchor_spl::token::{self, CloseAccount, Mint, Token, TokenAccount, TransferChecked};

use crate::constants::{CONFIG_SEED, ESCROW_SEED, VAULT_SEED};
use crate::errors::StrataSurgeError;
use crate::events::EscrowCancelled;
use crate::state::{EscrowState, EscrowStatus, PaymentAsset, ProtocolConfig};

#[derive(Accounts)]
pub struct CancelExpiredEscrow<'info> {
    #[account(mut)]
    pub client: Signer<'info>,

    #[account(
        seeds = [CONFIG_SEED],
        bump = config.bump
    )]
    pub config: Account<'info, ProtocolConfig>,

    #[account(
        mut,
        seeds = [ESCROW_SEED, client.key().as_ref(), &escrow_state.escrow_id.to_le_bytes()],
        bump = escrow_state.bump,
        has_one = client @ StrataSurgeError::UnauthorizedClient
    )]
    pub escrow_state: Account<'info, EscrowState>,

    #[account(
        mut,
        seeds = [VAULT_SEED, escrow_state.key().as_ref()],
        bump = escrow_state.vault_bump,
        token::mint = usdc_mint,
        token::authority = escrow_state
    )]
    pub escrow_vault: Account<'info, TokenAccount>,

    #[account(
        mut,
        token::mint = usdc_mint,
        token::authority = client
    )]
    pub client_usdc: Account<'info, TokenAccount>,

    #[account(address = config.usdc_mint)]
    pub usdc_mint: Account<'info, Mint>,

    /// Optional SPL token mint when cancelling an escrow funded with an alternative SPL asset (e.g. wETH / ETH)
    pub payment_mint: Option<Account<'info, Mint>>,

    /// Optional client SPL token account receiving the refund for a non-USDC SPL asset (e.g. wETH / ETH)
    #[account(mut)]
    pub client_payment_token: Option<Account<'info, TokenAccount>>,

    /// Optional escrow-owned SPL token vault holding a non-USDC SPL asset (e.g. wETH / ETH)
    #[account(mut)]
    pub escrow_payment_vault: Option<Account<'info, TokenAccount>>,

    pub token_program: Program<'info, Token>,
}

pub fn handler(ctx: Context<CancelExpiredEscrow>) -> Result<()> {
    let escrow = &ctx.accounts.escrow_state;
    let now = Clock::get()?.unix_timestamp;

    require!(
        escrow.status == EscrowStatus::Funded && now > escrow.deadline,
        StrataSurgeError::DeadlineNotReachedOrInvalidStatus
    );

    let refund_amount = escrow.amount;
    let client_key = escrow.client;
    let escrow_id_bytes = escrow.escrow_id.to_le_bytes();
    let signer_seeds: &[&[&[u8]]] = &[&[
        ESCROW_SEED,
        client_key.as_ref(),
        &escrow_id_bytes,
        &[escrow.bump],
    ]];

    match escrow.payment_asset {
        PaymentAsset::Usdc => {
            let refund_ctx = CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                TransferChecked {
                    from: ctx.accounts.escrow_vault.to_account_info(),
                    mint: ctx.accounts.usdc_mint.to_account_info(),
                    to: ctx.accounts.client_usdc.to_account_info(),
                    authority: ctx.accounts.escrow_state.to_account_info(),
                },
                signer_seeds,
            );
            token::transfer_checked(refund_ctx, refund_amount, ctx.accounts.usdc_mint.decimals)?;
        }
        PaymentAsset::Sol => {
            let escrow_info = ctx.accounts.escrow_state.to_account_info();
            let client_info = ctx.accounts.client.to_account_info();

            if refund_amount > 0 {
                **escrow_info.try_borrow_mut_lamports()? = escrow_info
                    .lamports()
                    .checked_sub(refund_amount)
                    .ok_or(StrataSurgeError::MathOverflow)?;
                **client_info.try_borrow_mut_lamports()? = client_info
                    .lamports()
                    .checked_add(refund_amount)
                    .ok_or(StrataSurgeError::MathOverflow)?;
            }
        }
        PaymentAsset::Eth => {
            let mint_acc = ctx
                .accounts
                .payment_mint
                .as_ref()
                .ok_or_else(|| error!(StrataSurgeError::DeadlineNotReachedOrInvalidStatus))?;
            let from_acc = ctx
                .accounts
                .escrow_payment_vault
                .as_ref()
                .ok_or_else(|| error!(StrataSurgeError::DeadlineNotReachedOrInvalidStatus))?;
            let to_acc = ctx
                .accounts
                .client_payment_token
                .as_ref()
                .ok_or_else(|| error!(StrataSurgeError::DeadlineNotReachedOrInvalidStatus))?;

            require_keys_eq!(from_acc.mint, mint_acc.key());
            require_keys_eq!(from_acc.owner, ctx.accounts.escrow_state.key());
            require_keys_eq!(to_acc.mint, mint_acc.key());
            require_keys_eq!(to_acc.owner, ctx.accounts.client.key());

            let refund_ctx = CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                TransferChecked {
                    from: from_acc.to_account_info(),
                    mint: mint_acc.to_account_info(),
                    to: to_acc.to_account_info(),
                    authority: ctx.accounts.escrow_state.to_account_info(),
                },
                signer_seeds,
            );
            token::transfer_checked(refund_ctx, refund_amount, mint_acc.decimals)?;
        }
    }

    let close_ctx = CpiContext::new_with_signer(
        ctx.accounts.token_program.to_account_info(),
        CloseAccount {
            account: ctx.accounts.escrow_vault.to_account_info(),
            destination: ctx.accounts.client.to_account_info(),
            authority: ctx.accounts.escrow_state.to_account_info(),
        },
        signer_seeds,
    );
    token::close_account(close_ctx)?;

    let escrow_mut = &mut ctx.accounts.escrow_state;
    escrow_mut.status = EscrowStatus::Cancelled;

    emit!(EscrowCancelled {
        escrow_id: escrow_mut.escrow_id,
        client: escrow_mut.client,
        refunded_amount: refund_amount,
    });

    Ok(())
}