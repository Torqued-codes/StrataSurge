use anchor_lang::prelude::*;
use anchor_spl::token::{self, CloseAccount, Mint, Token, TokenAccount, TransferChecked};

use crate::constants::{BPS_DENOMINATOR, CONFIG_SEED, ESCROW_SEED, VAULT_SEED};
use crate::errors::StrataSurgeError;
use crate::events::DeliverableUnlocked;
use crate::state::{EscrowState, EscrowStatus, PaymentAsset, ProtocolConfig};

#[derive(Accounts)]
pub struct ApproveAndUnlock<'info> {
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
        token::authority = escrow_state.provider
    )]
    pub provider_usdc: Account<'info, TokenAccount>,

    #[account(
        mut,
        token::mint = usdc_mint,
        token::authority = config.treasury
    )]
    pub treasury_usdc: Account<'info, TokenAccount>,

    #[account(address = config.usdc_mint)]
    pub usdc_mint: Account<'info, Mint>,

    /// Optional SPL token mint when settling a non-USDC SPL asset (e.g. wETH / ETH)
    pub payment_mint: Option<Account<'info, Mint>>,

    /// Optional provider SPL token account when settling a non-USDC SPL asset (e.g. wETH / ETH)
    #[account(mut)]
    pub provider_payment_token: Option<Account<'info, TokenAccount>>,

    /// Optional treasury SPL token account when settling a non-USDC SPL asset (e.g. wETH / ETH)
    #[account(mut)]
    pub treasury_payment_token: Option<Account<'info, TokenAccount>>,

    /// CHECK: Provider wallet receiving native SOL settlement when payment_asset is Sol
    #[account(mut, address = escrow_state.provider)]
    pub provider_account: UncheckedAccount<'info>,

    /// CHECK: Treasury wallet receiving native SOL fee when payment_asset is Sol
    #[account(mut, address = config.treasury)]
    pub treasury_account: UncheckedAccount<'info>,

    pub token_program: Program<'info, Token>,
}

pub fn handler(ctx: Context<ApproveAndUnlock>) -> Result<()> {
    let escrow = &ctx.accounts.escrow_state;
    require!(
        escrow.status == EscrowStatus::Submitted,
        StrataSurgeError::InvalidEscrowStatus
    );

    let total_amount = escrow.amount;
    let fee_bps = ctx.accounts.config.fee_bps as u64;
    let protocol_fee = total_amount
        .checked_mul(fee_bps)
        .ok_or(StrataSurgeError::MathOverflow)?
        .checked_div(BPS_DENOMINATOR)
        .ok_or(StrataSurgeError::MathOverflow)?;
    let net_payout = total_amount
        .checked_sub(protocol_fee)
        .ok_or(StrataSurgeError::MathOverflow)?;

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
            if protocol_fee > 0 {
                let fee_ctx = CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    TransferChecked {
                        from: ctx.accounts.escrow_vault.to_account_info(),
                        mint: ctx.accounts.usdc_mint.to_account_info(),
                        to: ctx.accounts.treasury_usdc.to_account_info(),
                        authority: ctx.accounts.escrow_state.to_account_info(),
                    },
                    signer_seeds,
                );
                token::transfer_checked(fee_ctx, protocol_fee, ctx.accounts.usdc_mint.decimals)?;
            }

            if net_payout > 0 {
                let payout_ctx = CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    TransferChecked {
                        from: ctx.accounts.escrow_vault.to_account_info(),
                        mint: ctx.accounts.usdc_mint.to_account_info(),
                        to: ctx.accounts.provider_usdc.to_account_info(),
                        authority: ctx.accounts.escrow_state.to_account_info(),
                    },
                    signer_seeds,
                );
                token::transfer_checked(payout_ctx, net_payout, ctx.accounts.usdc_mint.decimals)?;
            }
        }
        PaymentAsset::Sol => {
            let escrow_info = ctx.accounts.escrow_state.to_account_info();
            let treasury_info = ctx.accounts.treasury_account.to_account_info();
            let provider_info = ctx.accounts.provider_account.to_account_info();

            if protocol_fee > 0 {
                **escrow_info.try_borrow_mut_lamports()? = escrow_info
                    .lamports()
                    .checked_sub(protocol_fee)
                    .ok_or(StrataSurgeError::MathOverflow)?;
                **treasury_info.try_borrow_mut_lamports()? = treasury_info
                    .lamports()
                    .checked_add(protocol_fee)
                    .ok_or(StrataSurgeError::MathOverflow)?;
            }

            if net_payout > 0 {
                **escrow_info.try_borrow_mut_lamports()? = escrow_info
                    .lamports()
                    .checked_sub(net_payout)
                    .ok_or(StrataSurgeError::MathOverflow)?;
                **provider_info.try_borrow_mut_lamports()? = provider_info
                    .lamports()
                    .checked_add(net_payout)
                    .ok_or(StrataSurgeError::MathOverflow)?;
            }
        }
        PaymentAsset::Eth => {
            let mint_acc = ctx
                .accounts
                .payment_mint
                .as_ref()
                .ok_or_else(|| error!(StrataSurgeError::InvalidEscrowStatus))?;
            let provider_acc = ctx
                .accounts
                .provider_payment_token
                .as_ref()
                .ok_or_else(|| error!(StrataSurgeError::InvalidEscrowStatus))?;
            let treasury_acc = ctx
                .accounts
                .treasury_payment_token
                .as_ref()
                .ok_or_else(|| error!(StrataSurgeError::InvalidEscrowStatus))?;

            require_keys_eq!(provider_acc.mint, mint_acc.key());
            require_keys_eq!(provider_acc.owner, escrow.provider);
            require_keys_eq!(treasury_acc.mint, mint_acc.key());
            require_keys_eq!(treasury_acc.owner, ctx.accounts.config.treasury);

            if protocol_fee > 0 {
                let fee_ctx = CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    TransferChecked {
                        from: provider_acc.to_account_info(),
                        mint: mint_acc.to_account_info(),
                        to: treasury_acc.to_account_info(),
                        authority: ctx.accounts.escrow_state.to_account_info(),
                    },
                    signer_seeds,
                );
                token::transfer_checked(fee_ctx, protocol_fee, mint_acc.decimals)?;
            }

            if net_payout > 0 {
                let payout_ctx = CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    TransferChecked {
                        from: provider_acc.to_account_info(),
                        mint: mint_acc.to_account_info(),
                        to: provider_acc.to_account_info(),
                        authority: ctx.accounts.escrow_state.to_account_info(),
                    },
                    signer_seeds,
                );
                token::transfer_checked(payout_ctx, net_payout, mint_acc.decimals)?;
            }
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
    escrow_mut.status = EscrowStatus::Completed;

    emit!(DeliverableUnlocked {
        escrow_id: escrow_mut.escrow_id,
        client: escrow_mut.client,
        provider: escrow_mut.provider,
        net_payout,
        protocol_fee,
        deliverable_hash: escrow_mut.deliverable_hash,
        encrypted_key: escrow_mut.encrypted_key,
        key_len: escrow_mut.key_len,
    });

    Ok(())
}
