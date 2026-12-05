use anchor_lang::prelude::*;

use crate::constants::{ESCROW_SEED, MAX_ENCRYPTED_KEY_LEN};
use crate::errors::StrataSurgeError;
use crate::events::DeliverableSubmitted;
use crate::state::{EscrowState, EscrowStatus};

#[derive(Accounts)]
pub struct SubmitDeliverable<'info> {
    pub provider: Signer<'info>,

    #[account(
        mut,
        seeds = [ESCROW_SEED, escrow_state.client.as_ref(), &escrow_state.escrow_id.to_le_bytes()],
        bump = escrow_state.bump,
        has_one = provider @ StrataSurgeError::UnauthorizedProvider
    )]
    pub escrow_state: Account<'info, EscrowState>,
}

pub fn handler(
    ctx: Context<SubmitDeliverable>,
    deliverable_hash: [u8; 32],
    encrypted_key: [u8; 64],
    key_len: u8,
) -> Result<()> {
    let escrow = &mut ctx.accounts.escrow_state;

    require!(
        escrow.status == EscrowStatus::Funded,
        StrataSurgeError::InvalidEscrowStatus
    );

    let now = Clock::get()?.unix_timestamp;
    require!(now <= escrow.deadline, StrataSurgeError::DeadlineExpired);

    let len = key_len as usize;
    require!(
        len > 0 && len <= MAX_ENCRYPTED_KEY_LEN,
        StrataSurgeError::EmptyDeliverablePayload
    );
    require!(
        deliverable_hash != [0u8; 32] && encrypted_key[..len].iter().any(|&b| b != 0),
        StrataSurgeError::EmptyDeliverablePayload
    );

    escrow.deliverable_hash = deliverable_hash;
    escrow.encrypted_key = encrypted_key;
    escrow.key_len = key_len;
    escrow.status = EscrowStatus::Submitted;

    emit!(DeliverableSubmitted {
        escrow_id: escrow.escrow_id,
        provider: escrow.provider,
        deliverable_hash,
    });

    Ok(())
}