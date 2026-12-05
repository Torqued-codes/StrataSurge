use anchor_lang::prelude::*;
use anchor_spl::token::{self, CloseAccount, Mint, Token, TokenAccount, TransferChecked};

use crate::constants::{CONFIG_SEED, ESCROW_SEED, VAULT_SEED};
use crate::errors::StrataSurgeError;
use crate::events::EscrowCancelled;
use crate::state::{EscrowState, EscrowStatus, ProtocolConfig};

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