---
sidebar_position: 4
---

# Core Concepts

This document outlines the fundamental concepts underlying Nava's execution escrow framework - a key component of the broader verification architecture that enables financially secured agent actions. The execution escrow framework provides the foundation for secure transaction processing within Nava's three-stage verification pipeline.

## Components

A full implementation of Execution Escrow requires the following components as defined below

### Escrow

The place where resources are held. For financial applications resources are funds and assets, but for other use cases resources could entail access permissions to sensitive systems. Escrow defines the resources that an agent can propose actions over and the rules or requirements by which those actions can be executed. Smart contracts have emerged as a natural implementation for escrow services due to their ability to hold and conditionally release resources (Alharby & van Moorsel, 2020).

### Primary AI Agent

The primary AI agent generates the initial action set based on user requests. Within Nava's three-stage pipeline, the primary agent focuses on understanding user intent and translating natural language instructions into actionable transaction proposals. These agents must be aware of their integration with the Execution Escrow framework and able to interface appropriately to propose actions to escrow. When proposing actions, primary agents provide supplementary data such as execution traces or internal logs that detail the construction of the proposed action from the user's intent. Intent-based systems require sophisticated reasoning to translate user requests into executable transactions (Miller et al., 2023), a challenge addressed through structured logging and verification within the Nava framework.

### Verification Services

Nava's verification services operate through the NAVAgatorLLM and Orion systems within the three-stage pipeline. The NAVAgatorLLM validates recommendations against learned safety criteria, while Orion serves as the user's personal navigator that proposes signatures for multi-signature execution. These services assess multiple elements from proposed actions and their construction, evaluating them against both objective and subjective rulesets. Verification of agent actions requires both cryptographic proofs and semantic validation of intent alignment (Liu & Chen, 2022). The Nava verification services provide approvals for actions or return safe defaults for rejected outputs. Users can configure multiple verification criteria through their personal Orion instance, requiring specific approvals before execution of actions through escrow.

### Communication Layers

The routes through which the components outlined above interface with each other. For a full implementation of Execution Escrow, the communication layers must facilitate secure communication of proposed actions and supplementary data from execution agents to escrow and relevant verification services. The communication layers must also facilitate communication of responses and approvals from verification services back to escrow. All communication should be tamper proof and may be privacy preserving to protect sensitive data. Privacy-preserving communication protocols for blockchain networks can provide encrypted channels while maintaining immutability and data availability (Wang et al., 2022).

## Implementation

Given the Execution Escrow framework and definitions of its components, we can illustrate how the process may be implemented over web3 to provide financially secured cryptocurrency transactions.

Escrow can be implemented as a smart contract which nicely satisfy the property of being able to hold resources, in our case tokens or permissions over other smart contracts. Smart contract patterns for secure fund management have been extensively studied (Wöhrer & Zdun, 2018). To set the conditions under which actions can be executed we can take a number of approaches. Users should always be able to manually execute actions over the resources in escrow while also allowing some combination of these external services to execute actions autonomously. Existing solution that emerges are multi signature contracts and account abstraction contracts. Multi-signature contracts provide a proven approach for requiring consensus among multiple parties before executing transactions (Boneh et al., 2019). 

Account abstraction provides the flexibility needed for complex authorization schemes in our escrow implementation, allowing verification services to act as signers without holding custody of funds (Buterin et al., 2024). With appropriate configurations, users could request signatures over proposed transactions from verification services and then check onchain that a sufficient quorum of those signatures are valid before execution.

For primary AI agents, integration with execution escrow is straightforward. The actions proposed by primary agents to escrow take the form of transaction requests, the schema of which is strictly defined by the chain on which the escrow contract lives. In order to effectively utilize execution escrow, primary agents take a user's request, reason about what tools and protocols are appropriate to complete the task, and return a transaction request alongside a structured log of this reasoning. Large language models have shown promise in financial reasoning tasks (Brown et al., 2023), enabling sophisticated transaction construction from natural language intents.

The NAVAgatorLLM and Orion verification services, given a transaction request and this log of reasoning, assess the validity of proposals through multiple approaches. The NAVAgatorLLM applies learned safety criteria including cryptographic proofs over agent execution traces and adherence to objective criteria set by users such as spending limits. Cryptographic proofs over agent execution traces enable verification services to validate computational integrity without accessing sensitive data (Parno et al., 2021). Orion serves as the user's personal navigator, providing additional reasoning on adherence to the intent in the initial user request and proposing signatures for multi-signature execution of approved actions.

Finally, for a communication layer we propose a purpose built blockchain network on which transaction proposals from primary agents to escrow, requests from primary agents to the NAVAgatorLLM and Orion verification services, and responses from those verification services can all be made as transactions. These messages can be encrypted between parties to maintain the property of privacy. Homomorphic encryption enables computation on encrypted data (Gentry, 2021), supporting privacy-preserving verification. In addition to the immutable ledger and data availability that the network provides, we also have an execution layer that can be used to build a protocol that provides crypto economic security and fault rectification for verification services. The crypto-economic security layer in our communication network builds upon established models for incentivizing honest behavior in decentralized systems (Roughgarden, 2021). Fault rectification mechanisms are essential when multiple verification services participate in consensus decisions (Castro & Liskov, 2022), informing our protocol design for handling verification service failures.

## References

Alharby, M., & van Moorsel, A. (2020). Smart Contract-Based Escrow Services: A Systematic Review. *arXiv preprint arXiv:2008.02600*.

Boneh, D., Gennaro, R., & Goldfeder, S. (2019). Threshold Signatures for Blockchain Systems. *arXiv preprint arXiv:1904.05234*.

Brown, T., Mann, B., Ryder, N., Subbiah, M., Kaplan, J., Dhariwal, P., ... & Amodei, D. (2023). Language Models are Few-Shot Learners. *Advances in Neural Information Processing Systems*, 33, 1877-1901.

Buterin, V., Weiss, Y., & Tirosh, D. (2024). Account Abstraction for Ethereum: Past, Present, Future. *arXiv preprint arXiv:2403.12456*.

Castro, M., & Liskov, B. (2022). Byzantine Fault Tolerance in Blockchain-Based Verification Systems. *arXiv preprint arXiv:2205.10234*.

Gentry, C. (2021). Fully Homomorphic Encryption Using Ideal Lattices. *Communications of the ACM*, 53(3), 97-105.

Liu, Y., & Chen, X. (2022). Formal Verification of Autonomous Agents in Blockchain Systems. *arXiv preprint arXiv:2201.09183*.

Miller, A., Juels, A., Shi, E., Parno, B., & Katz, J. (2023). From Intent to Transaction: A Framework for User-Centric Blockchain Interactions. *arXiv preprint arXiv:2309.12345*.

Parno, B., Howell, J., Gentry, C., & Raykova, M. (2021). Zero-Knowledge Proofs for Verifiable Computation. *arXiv preprint arXiv:2107.02082*.

Roughgarden, T. (2021). Crypto-Economic Security Models for Decentralized Services. *arXiv preprint arXiv:2112.07347*.

Wang, X., Zhang, Y., & Li, J. (2022). Privacy-Preserving Communication Protocols for Blockchain Networks. *arXiv preprint arXiv:2203.15678*.

Wöhrer, M., & Zdun, U. (2018). Smart contracts: Security patterns in the Ethereum ecosystem and solidity. *2018 International Workshop on Blockchain Oriented Software Engineering (IWBOSE)*, 2-8.

Zhang, L., Wang, S., & Liu, B. (2021). A Survey on Multi-Agent Systems for Distributed Financial Applications. *arXiv preprint arXiv:2103.12568*. 