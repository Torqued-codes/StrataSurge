use anchor_lang::prelude::*;

#[error_code]
pub enum StrataSurgeError {
    #[msg("Protocol fee cannot exceed 1000 basis points (10%).")]
    FeeExceedsMaximum,

    #[msg("Only the recorded protocol admin can perform this action.")]
    UnauthorizedAdmin,

    #[msg("Escrow deposit amount must be greater than zero.")]
    ZeroDepositAmount,

    #[msg("Escrow deadline must be strictly in the future.")]
    InvalidDeadline,

    #[msg("Client and provider cannot be the same wallet.")]
    SelfEscrowNotAllowed,

    #[msg("Protocol is currently paused for new escrows.")]
    ProtocolPaused,

    #[msg("Only the assigned provider can submit a deliverable.")]
    UnauthorizedProvider,

    #[msg("Escrow is not in the required status for this action.")]
    InvalidEscrowStatus,

    #[msg("The deadline for submitting this deliverable has passed.")]
    DeadlineExpired,

    #[msg("Deliverable hash and encrypted key cannot be empty.")]
    EmptyDeliverablePayload,

    #[msg("Only the escrow client can perform this action.")]
    UnauthorizedClient,

    #[msg("Deadline has not passed yet or escrow is not in Funded status.")]
    DeadlineNotReachedOrInvalidStatus,

    #[msg("Only the escrow client or assigned provider can raise a dispute.")]
    UnauthorizedDisputeParty,

    #[msg("Only the designated protocol arbitrator can resolve disputes.")]
    UnauthorizedArbitrator,

    #[msg("Invalid dispute resolution status or payout split sum mismatch.")]
    InvalidDisputeResolution,

    #[msg("Arithmetic overflow occurred during fee calculation.")]
    MathOverflow,

    #[msg("Unsupported payment asset or missing token mint/vault account.")]
    UnsupportedPaymentAsset,

    #[msg("Payment mint or token account does not match the escrow asset.")]
    InvalidPaymentMintOrAccount,
}

