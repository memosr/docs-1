# Orion Verification Service

Orion is Nava's automated verification service that provides independent transaction validation and approval within the execution escrow ecosystem. It serves as the critical arbitration layer that ensures transaction integrity and enforces security protocols.

## What is Orion?

Orion is an autonomous verification service that monitors blockchain events, validates transaction manifests, and provides independent approval or rejection of proposed transactions. It operates as the arbiter component in Nava's multi-signature escrow system.

### Core Functions

- **Event Monitoring**: Continuously polls blockchain contracts for transaction requests
- **Manifest Verification**: Fetches and validates encrypted transaction manifests from IPFS
- **Hash Integrity**: Verifies the cryptographic integrity of transaction data
- **Automated Approval**: Signs valid transactions for Safe multisig execution
- **Security Enforcement**: Rejects transactions that fail verification criteria

## Architecture Overview

### Verification Workflow

```mermaid
flowchart TD
    A["📥 Transaction Request<br/>Posted to Nava Blockchain"] --> B["👁️ Orion Event Monitor<br/>Detects RequestCreated Event"]
    B --> C["📁 Fetch Encrypted Manifest<br/>from IPFS via CID"]
    C --> D["🔐 Decrypt Manifest<br/>using Arbiter PGP Key"]
    D --> E["✅ Verify Hash Integrity<br/>Compare computed vs stored hash"]
    E --> F{"🤔 Validation<br/>Successful?"}
    F -->|Yes| G["✍️ Generate Approval Signature<br/>for Safe Multisig"]
    F -->|No| H["❌ Reject Transaction<br/>Log Security Violation"]
    G --> I["📤 Submit to Safe<br/>for Execution"]
    H --> J["🚫 Transaction Blocked"]
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#fff3e0
    style D fill:#fce4ec
    style E fill:#f1f8e9
    style F fill:#fff9c4
    style G fill:#e8f5e8
    style H fill:#ffebee
    style I fill:#e8f5e8
    style J fill:#ffebee
```

### System Components

1. **Event Polling System**: Monitors Nava blockchain for `RequestCreated` events
2. **IPFS Integration**: Fetches encrypted transaction manifests using Pinata gateway
3. **PGP Decryption**: Decrypts manifests using arbiter's private key
4. **Hash Verification**: Validates transaction integrity using cryptographic hashes
5. **Safe Integration**: Signs approved transactions for multisig execution

## Technical Implementation

### Event Detection

Orion continuously polls the Nava blockchain inbox contract for new transaction requests:

```typescript
// Simplified event polling logic
async pollForEvents() {
    const events = await this.contract.getPastEvents('RequestCreated', {
        fromBlock: this.lastProcessedBlock + 1,
        toBlock: 'latest'
    });
    
    for (const event of events) {
        await this.processRequestCreatedEvent(event);
    }
}
```

### Manifest Verification Process

1. **Fetch from IPFS**: Retrieve encrypted manifest using CID from event
2. **PGP Decryption**: Decrypt using arbiter's private key and passphrase
3. **Parse Content**: Extract transaction details and metadata
4. **Hash Validation**: Compute hash and compare with stored manifest hash
5. **Integrity Check**: Verify all transaction parameters match expectations

### Security Validation

Orion performs multiple security checks:

- **Cryptographic Integrity**: Hash verification ensures data hasn't been tampered with
- **PGP Authentication**: Verifies transaction manifest was signed by authorized executor
- **Parameter Validation**: Ensures transaction parameters are within acceptable bounds
- **Temporal Constraints**: Validates transaction timing and expiration

## Configuration Requirements

### Environment Variables

```env
# Blockchain Configuration
RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
PRIVATE_KEY=0x...                    # Orion's signing key
ESCROW_ADDRESS=0x...                 # Safe multisig address
CHAIN_ID=11155111                    # Network chain ID

# Nava Blockchain
NAVA_RPC=https://rpc.nava.network
INBOX_ADDRESS=0x...                  # Nava inbox contract

# IPFS Configuration
PINATA_JWT=your-pinata-jwt-token
PINATA_GATEWAY_KEY=your-gateway-key
NEXT_PUBLIC_GATEWAY_URL=https://gateway.pinata.cloud

# PGP Verification Keys
PGP_ARBITER_PRIVATE_KEY="-----BEGIN PGP PRIVATE KEY BLOCK-----..."
PGP_ARBITER_PASSPHRASE=secure-passphrase
```

### Service Configuration

```typescript
interface ServiceConfig {
    rpcUrl: string;
    privateKey: string;
    escrowAddress: string;
    chainId: number;
    pinataJWT: string;
    pinataGateway: string;
    pinataGatewayKey: string;
    inboxAddress: string;
    navaRpc: string;
    pgpArbiterPrivateKey: string;
    pgpArbiterPassphrase: string;
}
```

## Deployment and Operations

### Service Startup

```bash
# Install dependencies
pnpm install

# Build the service
pnpm build

# Start verification service
pnpm start
```

### Monitoring and Status

The service provides real-time status information:

- **Current Block**: Latest processed block number
- **Service Status**: Running/stopped state
- **Event Processing**: Number of events processed
- **Error Tracking**: Failed verification attempts

### Graceful Shutdown

Orion handles shutdown signals gracefully:

```typescript
process.on('SIGINT', async () => {
    console.log('Shutting down gracefully...');
    await service.stop();
    process.exit(0);
});
```

## Security Features

### Multi-Layer Verification

1. **Cryptographic Integrity**: Hash-based verification of all transaction data
2. **PGP Authentication**: Digital signature verification from authorized sources
3. **Blockchain Immutability**: Event logs provide immutable audit trail
4. **Safe Integration**: Multi-signature requirement for final execution

### Error Handling

- **Network Failures**: Automatic retry with exponential backoff
- **IPFS Timeouts**: 15-second timeout with graceful failure handling
- **Decryption Errors**: Secure key management with detailed error logging
- **Validation Failures**: Clear rejection reasons for audit purposes

### Audit Trail

All verification decisions are logged with:

- **Transaction Details**: Complete transaction parameters
- **Verification Results**: Pass/fail status with reasons
- **Timing Information**: Processing timestamps
- **Error Context**: Detailed failure information for debugging

## Integration with Execution Escrow

Orion operates as the verification component within the broader execution escrow ecosystem:

- **Receives requests** from AI agents via execution escrow framework
- **Validates transactions** according to security protocols
- **Provides approvals** for Safe multisig execution
- **Maintains independence** from transaction proposers

This ensures that all AI-proposed transactions undergo independent verification before execution, providing a critical security layer for autonomous blockchain operations. 