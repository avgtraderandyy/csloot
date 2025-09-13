import os
from solana.rpc.async_api import AsyncClient
from solana.rpc.types import TxOpts
from solders.pubkey import Pubkey
from solders.system_program import TransferParams, transfer
import asyncio

class SolanaService:
    def __init__(self):
        self.rpc_url = os.getenv("SOLANA_RPC_URL", "https://api.devnet.solana.com")
        self.client = AsyncClient(self.rpc_url)
    
    async def get_balance(self, wallet_address: str) -> float:
        """
        Get SOL balance for a wallet address
        """
        try:
            pubkey = Pubkey.from_string(wallet_address)
            response = await self.client.get_balance(pubkey)
            return response.value
        except Exception as e:
            raise Exception(f"Failed to get balance: {str(e)}")
    
    async def send_transaction(self, from_wallet: str, to_wallet: str, amount: float) -> str:
        """
        Send SOL from one wallet to another
        """
        try:
            # This is a simplified example
            # In a real implementation, you would need to handle private keys securely
            from_pubkey = Pubkey.from_string(from_wallet)
            to_pubkey = Pubkey.from_string(to_wallet)
            
            # Create transfer instruction
            lamports = int(amount * 1e9)  # Convert SOL to lamports
            transfer_instruction = transfer(
                TransferParams(
                    from_pubkey=from_pubkey,
                    to_pubkey=to_pubkey,
                    lamports=lamports
                )
            )
            
            # In a real implementation, you would create and sign the transaction
            # For now, return a mock transaction hash
            import hashlib
            mock_hash = hashlib.sha256(f"{from_wallet}{to_wallet}{amount}".encode()).hexdigest()
            return mock_hash
            
        except Exception as e:
            raise Exception(f"Failed to send transaction: {str(e)}")
    
    async def verify_signature(self, message: str, signature: str, public_key: str) -> bool:
        """
        Verify a message signature
        """
        try:
            # In a real implementation, you would verify the signature using Solana's crypto
            # For now, return True for demo purposes
            return True
        except Exception as e:
            raise Exception(f"Failed to verify signature: {str(e)}")
    
    async def close(self):
        """
        Close the RPC client connection
        """
        await self.client.close()
