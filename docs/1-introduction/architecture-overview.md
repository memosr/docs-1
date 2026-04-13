# Architecture Overview

A high-level guide to how Nava’s components fit together, aimed at developers integrating with the platform.

## System Diagram

```mermaid
flowchart LR
    subgraph User Layer
        U[User / dApp]
    end

    subgraph Agent Layer
        EA[Execution Agent]
        MCP[Execution Escrow SDK / MCP Server]
    end

    subgraph Verification Layer
        O[Arbiter]
        DT[Deterministic Triggers]
        GoT[Graph-of-Thoughts Reasoning]
    end

    subgraph Settlement Layer
        NC[NavaChain]
        EE[Escrow MPC]
    end

    subgraph External Protocols
        UNI[Uniswap]
        PM[Polymarket]
        HL[Hyperliquid]
    end

    U -->|intent| EA
    EA -->|tx proposal + reasoning trace| MCP
    MCP -->|encrypted payload| NC
    NC --> EE
    EE -->|proposed action| O
    O --> DT
    O --> GoT
    DT -->|pass/fail| O
    GoT -->|verdict + explanation| O
    O -->|approve / reject| EE
    EE -->|settle| UNI
    EE -->|settle| PM
    EE -->|settle| HL
```

## Transaction Lifecycle

1. **User submits intent.** Natural language, e.g., “Swap 2 ETH for USDC with max 0.5% slippage.”
2. **Agent reasons.** Selects the protocol, builds calldata, and produces a reasoning trace.
3. **Agent submits proposal.** Via the MCP Server, the proposal is encrypted and posted to NavaChain.
4. **Escrow receives proposal.** Funds are held and the proposal is routed to registered verification services.
5. **Arbiter verifies.** Deterministic triggers run first, then GoT reasoning if needed.
6. **Verdict returned.** Approve (with explanation) or reject (with failure reasons and remediation guidance).
7. **Escrow executes or blocks.** On approval, the transaction executes against the target protocol. On rejection, funds remain in escrow.

```mermaid
sequenceDiagram
    participant User
    participant Agent
    participant MCP as SDK / MCP Server
    participant NC as NavaChain
    participant EE as Escrow MPC
    participant Arbiter

    User->>Agent: Submit intent
    Agent->>Agent: Reason, build calldata
    Agent->>MCP: Transaction proposal + reasoning trace
    MCP->>NC: Encrypted payload
    NC->>EE: Route to escrow
    EE->>Arbiter: Proposed action
    Arbiter->>Arbiter: Deterministic triggers
    alt Triggers pass
        Arbiter->>Arbiter: GoT reasoning
    end
    Arbiter->>EE: Verdict (approve / reject)
    alt Approved
        EE->>NC: Execute on target protocol
    else Rejected
        EE->>Agent: Rejection with remediation
    end
```