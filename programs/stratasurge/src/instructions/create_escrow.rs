use anchor_lang::prelude::*;
use anchor_lang::system_program::{self, Transfer as SystemTransfer};
use anchor_spl::token::{self, Mint, Token, TokenAccount, TransferChecked};

use crate::constants::{CONFIG_SEED, ESCROW_SEED, VAULT_SEED};
use crate::errors::StrataSurgeError;
use crate::events::EscrowCreated;
use crate::state::{EscrowState, EscrowStatus, PaymentAsset, ProtocolConfig};

#[derive(Accounts)]
#[instruction(escrow_id: u64)]
pub struct CreateEscrow<'info> {
    #[account(mut)]
    pub client: Signer<'info>,

    /// CHECK: Service provider / merchant wallet assigned to this escrow
    pub provider: UncheckedAccount<'info>,

    #[account(
        seeds = [CONFIG_SEED],
        bump = config.bump
    )]
    pub config: Account<'info, ProtocolConfig>,

    #[account(address = config.usdc_mint)]
    pub usdc_mint: Account<'info, Mint>,

    #[account(
        mut,
        token::mint = usdc_mint,
        token::authority = client
    )]
    pub client_usdc: Account<'info, TokenAccount>,

    /// Optional SPL token mint when creating an escrow with an alternative asset (e.g. wETH / ETH)
    pub payment_mint: Option<Account<'info, Mint>>,

    /// Optional client SPL token account when paying with a non-USDC SPL token (e.g. wETH / ETH)
    #[account(mut)]
    pub client_payment_token: Option<Account<'info, TokenAccount>>,

    /// Optional escrow-owned SPL token vault when paying with a non-USDC SPL token (e.g. wETH / ETH)
    #[account(mut)]
    pub escrow_payment_vault: Option<Account<'info, TokenAccount>>,

    #[account(
        init,
        payer = client,
        space = 8 + EscrowState::INIT_SPACE,
        seeds = [ESCROW_SEED, client.key().as_ref(), &escrow_id.to_le_bytes()],
        bump
    )]
    pub escrow_state: Account<'info, EscrowState>,

    #[account(
        init,
        payer = client,
        seeds = [VAULT_SEED, escrow_state.key().as_ref()],
        bump,
        token::mint = usdc_mint,
        token::authority = escrow_state
    )]
    pub escrow_vault: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

pub fn handler(
    ctx: Context<CreateEscrow>,
    escrow_id: u64,
    amount: u64,
    deadline: i64,
    payment_asset: Option<PaymentAsset>,
) -> Result<()> {
    require!(!ctx.accounts.config.paused, StrataSurgeError::ProtocolPaused);
    require!(amount > 0, StrataSurgeError::ZeroDepositAmount);
    require!(
        ctx.accounts.client.key() != ctx.accounts.provider.key(),
        StrataSurgeError::SelfEscrowNotAllowed
    );

    let now = Clock::get()?.unix_timestamp;
    require!(deadline > now, StrataSurgeError::InvalidDeadline);

    let selected_asset = payment_asset.unwrap_or(PaymentAsset::Usdc);
    let mut recorded_mint = ctx.accounts.usdc_mint.key();

    match selected_asset {
        PaymentAsset::Usdc => {
            let transfer_ctx = CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                TransferChecked {
                    from: ctx.accounts.client_usdc.to_account_info(),
                    mint: ctx.accounts.usdc_mint.to_account_info(),
                    to: ctx.accounts.escrow_vault.to_account_info(),
                    authority: ctx.accounts.client.to_account_info(),
                },
            );
            token::transfer_checked(transfer_ctx, amount, ctx.accounts.usdc_mint.decimals)?;
            recorded_mint = ctx.accounts.usdc_mint.key();
        }
        PaymentAsset::Sol => {
            let sol_transfer_ctx = CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                SystemTransfer {
                    from: ctx.accounts.client.to_account_info(),
                    to: ctx.accounts.escrow_state.to_account_info(),
                },
            );
            system_program::transfer(sol_transfer_ctx, amount)?;
            recorded_mint = Pubkey::default();
        }
        PaymentAsset::Eth => {
            let mint_acc = ctx
                .accounts
                .payment_mint
                .as_ref()
                .ok_or_else(|| error!(StrataSurgeError::ZeroDepositAmount))?;
            let from_acc = ctx
                .accounts
                .client_payment_token
                .as_ref()
                .ok_or_else(|| error!(StrataSurgeError::ZeroDepositAmount))?;
            let to_acc = ctx
                .accounts
                .escrow_payment_vault
                .as_ref()
                .ok_or_else(|| error!(StrataSurgeError::ZeroDepositAmount))?;

            require_keys_eq!(from_acc.mint, mint_acc.key());
            require_keys_eq!(from_acc.owner, ctx.accounts.client.key());
            require_keys_eq!(to_acc.mint, mint_acc.key());
            require_keys_eq!(to_acc.owner, ctx.accounts.escrow_state.key());

            let transfer_ctx = CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                TransferChecked {
                    from: from_acc.to_account_info(),
                    mint: mint_acc.to_account_info(),
                    to: to_acc.to_account_info(),
                    authority: ctx.accounts.client.to_account_info(),
                },
            );
            token::transfer_checked(transfer_ctx, amount, mint_acc.decimals)?;
            recorded_mint = mint_acc.key();
        }
    }

    let escrow = &mut ctx.accounts.escrow_state;
    escrow.escrow_id = escrow_id;
    escrow.client = ctx.accounts.client.key();
    escrow.provider = ctx.accounts.provider.key();
    escrow.payment_asset = selected_asset;
    escrow.payment_mint = recorded_mint;
    escrow.amount = amount;
    escrow.deadline = deadline;
    escrow.status = EscrowStatus::Funded;
    escrow.deliverable_hash = [0u8; 32];
    escrow.encrypted_key = [0u8; 64];
    escrow.key_len = 0;
    escrow.bump = ctx.bumps.escrow_state;
    escrow.vault_bump = ctx.bumps.escrow_vault;

    emit!(EscrowCreated {
        escrow_id,
        client: escrow.client,
        provider: escrow.provider,
        amount,
        deadline,
    });

    Ok(())
}




