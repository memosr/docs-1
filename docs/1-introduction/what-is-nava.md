---
slug: /
---

# What is Nava

Nava provides Guardian-based verification for AI agent blockchain transactions. It combines escrow, safety analysis, and financial coverage to make autonomous execution reliable and institution-ready.

## The Problem

Autonomous AI agents are rapidly becoming first-class participants in financial markets, executing perpetual trades, managing lending positions, and composing multi-step DeFi strategies. But nothing verifies that what an agent was told to do matches what it actually executes. An agent instructed to “swap 100 USDC for ETH with at most 2% slippage on Uniswap” may route through an unverified contract, accept excessive slippage, interact with a sanctioned token, or execute on the wrong protocol version. There is no verification layer between intent and execution.

## How Nava Works

Nava is a middleware layer that sits between agent intent and on-chain execution, intercepting transactions after the agent constructs them but before they reach the blockchain. Every transaction proposed by an agent passes through the Nava verification pipeline before any funds move.

## Core Components

Nava is built from three main systems. Each is documented in detail on its own page:

- **[Execution Escrow](/introduction/execution-escrow)**: The escrow workflow, SDK, and MCP Server that agents use to submit, verify, and execute transactions.
- **[Guardian](/introduction/guardian)**: The hybrid verification engine that evaluates every proposed transaction using deterministic checks and LLM-powered reasoning.
- **[Nava Chain](/introduction/navachain)**: The dedicated settlement and coordination layer that records verification decisions and routes messages between agents, escrow, and verification services.

For a full walkthrough of how these components interact, see the [Architecture Overview](/introduction/architecture-overview).

## Integration Path

The simplest integration path for developers:

```
Your Agent  --->  Nava SDK/MCP Server  --->  NavaChain + Guardian
```

1. Install the SDK or configure the MCP Server
2. Submit transaction proposals with intent and calldata
3. Receive verification verdicts with full reasoning traces
4. Optionally enable auto-execution on approval

No need to interact with NavaChain directly, deploy contracts, or run verification infrastructure.
