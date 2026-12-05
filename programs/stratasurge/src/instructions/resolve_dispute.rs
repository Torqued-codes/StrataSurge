use anchor_lang::prelude::*;
use anchor_spl::token::{self, CloseAccount, Mint, Token, TokenAccount, TransferChecked};

use crate::constants::{BPS_DENOMINATOR, CONFIG_SEED, ESCROW_SEED, VAULT_SEED};
use crate::errors::StrataSurgeError;
use crate::events::DisputeResolved;
use crate::state::{EscrowState, EscrowStatus, ProtocolConfig};

#[derive(Accounts)]
pub struct ResolveDispute<'info> {
    pub arbitrator: Signer<'info>,

    /// CHECK: Client wallet receiving rent lamports when escrow_vault closes
    #[account(mut, address = escrow_state.client)]
    pub client: UncheckedAccount<'info>,

    #[account(
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = arbitrator @ StrataSurgeError::UnauthorizedArbitrator
    )]
    pub config: Account<'info, ProtocolConfig>,

    #[account(
        mut,
        seeds = [ESCROW_SEED, escrow_state.client.as_ref(), &escrow_state.escrow_id.to_le_bytes()],
        bump = escrow_state.bump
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
        token::authority = escrow_state.client
    )]
    pub client_usdc: Account<'info, TokenAccount>,

    #[account(
        mut,
        token::mint = usdc_mint,
        token::authority = config.treasury
    )]
    pub treasury_usdc: Account<'info, TokenAccount>,

    #[account(address = config.usdc_mint)]
    pub usdc_mint: Account<'info, Mint>,

    pub token_program: Program<'info, Token>,
}

pub fn handler(
    ctx: Context<ResolveDispute>,
    provider_award: u64,
    client_refund: u64,
    release_key: bool,
) -> Result<()> {
    let escrow = &ctx.accounts.escrow_state;
    require!(
        escrow.status == EscrowStatus::Disputed,
        StrataSurgeError::InvalidDisputeResolution
    );

    let total_award = provider_award
        .checked_add(client_refund)
        .ok_or(StrataSurgeError::MathOverflow)?;
    require!(
        total_award == escrow.amount,
        StrataSurgeError::InvalidDisputeResolution
    );

    let fee_bps = ctx.accounts.config.fee_bps as u64;
    let protocol_fee = provider_award
        .checked_mul(fee_bps)
        .ok_or(StrataSurgeError::MathOverflow)?
        .checked_div(BPS_DENOMINATOR)
        .ok_or(StrataSurgeError::MathOverflow)?;
    let net_provider_payout = provider_award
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

    if net_provider_payout > 0 {
        let provider_ctx = CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            TransferChecked {
                from: ctx.accounts.escrow_vault.to_account_info(),
                mint: ctx.accounts.usdc_mint.to_account_info(),
                to: ctx.accounts.provider_usdc.to_account_info(),
                authority: ctx.accounts.escrow_state.to_account_info(),
            },
            signer_seeds,
        );
        token::transfer_checked(
            provider_ctx,
            net_provider_payout,
            ctx.accounts.usdc_mint.decimals,
        )?;
    }

    if client_refund > 0 {
        let client_ctx = CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            TransferChecked {
                from: ctx.accounts.escrow_vault.to_account_info(),
                mint: ctx.accounts.usdc_mint.to_account_info(),
                to: ctx.accounts.client_usdc.to_account_info(),
                authority: ctx.accounts.escrow_state.to_account_info(),
            },
            signer_seeds,
        );
        token::transfer_checked(client_ctx, client_refund, ctx.accounts.usdc_mint.decimals)?;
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
    escrow_mut.status = EscrowStatus::Resolved;

    let emitted_key = if release_key {
        escrow_mut.encrypted_key
    } else {
        [0u8; 64]
    };
    let emitted_key_len = if release_key { escrow_mut.key_len } else { 0 };

    emit!(DisputeResolved {
        escrow_id: escrow_mut.escrow_id,
        provider_payout: net_provider_payout,
        client_refund,
        protocol_fee,
        key_released: release_key,
        encrypted_key: emitted_key,
        key_len: emitted_key_len,
    });

    Ok(())
}