use anchor_lang::prelude::*;

use crate::constants::ESCROW_SEED;
use crate::errors::StrataSurgeError;
use crate::events::DisputeRaised;
use crate::state::{EscrowState, EscrowStatus};

#[derive(Accounts)]
pub struct RaiseDispute<'info> {
    pub caller: Signer<'info>,

    #[account(
        mut,
        seeds = [ESCROW_SEED, escrow_state.client.as_ref(), &escrow_state.escrow_id.to_le_bytes()],
        bump = escrow_state.bump
    )]
    pub escrow_state: Account<'info, EscrowState>,
}

pub fn handler(ctx: Context<RaiseDispute>) -> Result<()> {
    let escrow = &mut ctx.accounts.escrow_state;
    let caller_key = ctx.accounts.caller.key();

    require!(
        caller_key == escrow.client || caller_key == escrow.provider,
        StrataSurgeError::UnauthorizedDisputeParty
    );
    require!(
        escrow.status == EscrowStatus::Submitted,
        StrataSurgeError::InvalidEscrowStatus
    );

    escrow.status = EscrowStatus::Disputed;

    emit!(DisputeRaised {
        escrow_id: escrow.escrow_id,
        raised_by: caller_key,
    });

    Ok(())
}
