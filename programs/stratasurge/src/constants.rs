use anchor_lang::prelude::Pubkey;

pub const CONFIG_SEED: &[u8] = b"config";
pub const ESCROW_SEED: &[u8] = b"escrow";
pub const VAULT_SEED: &[u8] = b"vault";

pub const MAX_FEE_BPS: u16 = 1_000; // 10% hard cap (REQ-02)
pub const BPS_DENOMINATOR: u64 = 10_000;
pub const MAX_ENCRYPTED_KEY_LEN: usize = 64;

pub const SOL_DECIMALS: u8 = 9;
pub const USDC_DECIMALS: u8 = 6;
pub const ETH_DECIMALS: u8 = 8;

/// Solana Mainnet USDC mint (`EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`)
pub const MAINNET_USDC_MINT: Pubkey = anchor_lang::solana_program::pubkey!(
    "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"
);

/// Solana Mainnet Wormhole wrapped ETH (wETH) mint (`7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs`)
pub const MAINNET_WETH_MINT: Pubkey = anchor_lang::solana_program::pubkey!(
    "7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs"
);