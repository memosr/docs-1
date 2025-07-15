---
sidebar_position: 4
---

# Arbiter Agent Usage Guide

This guide demonstrates how to interact with and monitor the Arbiter Agent, the security verification component of the Navalabs system.

## Overview

The Arbiter Agent operates independently from the Execution Agent, providing security verification for all proposed transactions. Understanding its operation is crucial for maintaining system security.

## Basic Interaction

### Command Line Monitoring

```bash
# Check arbiter status
navalabs arbiter status

# View recent verifications
navalabs arbiter recent

# Check verification queue
navalabs arbiter queue

# View metrics
navalabs arbiter metrics
```

### Verification Process

When a transaction is proposed, the Arbiter Agent:

1. **Receives Encrypted Manifest** from Execution Agent
2. **Decrypts and Analyzes** transaction details
3. **Performs Security Checks** on contracts and parameters
4. **Generates Verification Report** with approval/rejection
5. **Signs and Uploads** report to IPFS

## Monitoring Verification Activity

### Real-time Monitoring

```bash
# Watch verification activity
navalabs arbiter watch

# Monitor specific transaction
navalabs arbiter watch <transaction-id>

# Stream verification logs
navalabs arbiter logs --follow
```

### Verification Status

```bash
# Check verification status
navalabs arbiter verify-status <transaction-id>

# View verification details
navalabs arbiter verify-details <transaction-id>

# Get verification report
navalabs arbiter report <transaction-id>
```

## Understanding Verification Results

### Approval Status

```yaml
verification_result:
  status: "APPROVED"
  confidence: 0.95
  risk_level: "LOW"
  checks_passed: 12
  checks_failed: 0
  execution_recommended: true
```

### Rejection Status

```yaml
verification_result:
  status: "REJECTED"
  confidence: 0.98
  risk_level: "HIGH"
  checks_passed: 8
  checks_failed: 4
  rejection_reasons:
    - "Unknown smart contract"
    - "Excessive slippage"
    - "Insufficient liquidity"
```

### Pending Status

```yaml
verification_result:
  status: "PENDING"
  confidence: 0.75
  risk_level: "MEDIUM"
  checks_passed: 10
  checks_failed: 2
  requires_review: true
  estimated_completion: "2024-01-15T10:30:00Z"
```

## Security Verification Features

### Smart Contract Analysis

```bash
# Analyze specific contract
navalabs arbiter analyze-contract 0x1234567890123456789012345678901234567890

# Check contract reputation
navalabs arbiter contract-reputation 0x1234567890123456789012345678901234567890

# View contract analysis history
navalabs arbiter contract-history 0x1234567890123456789012345678901234567890
```

### Risk Assessment

```bash
# Perform risk assessment
navalabs arbiter risk-assess <transaction-id>

# View risk breakdown
navalabs arbiter risk-breakdown <transaction-id>

# Check risk thresholds
navalabs arbiter risk-thresholds
```

## Alert Management

### Configuring Alerts

```bash
# Set up security alerts
navalabs arbiter alerts create \
  --type security_threat \
  --threshold high \
  --webhook https://your-webhook.com

# Configure rejection rate alerts
navalabs arbiter alerts create \
  --type rejection_rate \
  --threshold 0.1 \
  --email admin@example.com
```

### Managing Alerts

```bash
# List active alerts
navalabs arbiter alerts list

# View alert history
navalabs arbiter alerts history

# Disable alert
navalabs arbiter alerts disable <alert-id>
```

## Performance Monitoring

### Metrics Overview

```bash
# View performance metrics
navalabs arbiter metrics performance

# Check throughput
navalabs arbiter metrics throughput

# Monitor response times
navalabs arbiter metrics response-time
```

### Key Performance Indicators

```yaml
performance_metrics:
  average_verification_time: "45s"
  verification_throughput: "80/hour"
  approval_rate: "85%"
  rejection_rate: "12%"
  error_rate: "3%"
  uptime: "99.9%"
```

## Troubleshooting

### Common Issues

#### High Rejection Rate

```bash
# Diagnose rejection reasons
navalabs arbiter diagnose rejection-rate

# Review recent rejections
navalabs arbiter rejections recent --limit 10

# Analyze rejection patterns
navalabs arbiter rejections analyze
```

#### Slow Verification

```bash
# Check verification queue
navalabs arbiter queue status

# Monitor resource usage
navalabs arbiter resources

# Optimize performance
navalabs arbiter optimize
```

#### Verification Timeouts

```bash
# Check timeout settings
navalabs arbiter config get verification_timeout

# View timed-out verifications
navalabs arbiter timeouts recent

# Adjust timeout settings
navalabs arbiter config set verification_timeout 120
```

## Security Operations

### Manual Verification

```bash
# Force manual verification
navalabs arbiter manual-verify <transaction-id>

# Override verification result
navalabs arbiter override <transaction-id> --status APPROVED --reason "Manual review"

# Request second opinion
navalabs arbiter second-opinion <transaction-id>
```

### Security Incident Response

```bash
# Report security incident
navalabs arbiter incident report \
  --type suspicious_transaction \
  --transaction-id <transaction-id> \
  --severity high

# Block suspicious address
navalabs arbiter blacklist add 0x1234567890123456789012345678901234567890

# Emergency stop
navalabs arbiter emergency-stop
```

## Configuration Management

### Runtime Configuration

```bash
# View current configuration
navalabs arbiter config show

# Update risk thresholds
navalabs arbiter config set risk_thresholds.high_risk_amount 5000

# Reload configuration
navalabs arbiter config reload
```

### Security Settings

```bash
# Enable strict mode
navalabs arbiter config set security.strict_mode true

# Update verification timeout
navalabs arbiter config set verification.timeout 90

# Configure external integrations
navalabs arbiter config set integrations.mythx.enabled true
```

## API Integration

### REST API

```bash
# Get verification status
curl -X GET \
  "https://api.navalabs.io/arbiter/verify/status/<transaction-id>" \
  -H "Authorization: Bearer $API_KEY"

# Submit manual verification
curl -X POST \
  "https://api.navalabs.io/arbiter/verify/manual" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"transaction_id": "tx123", "override": true}'
```

### Webhook Events

```javascript
// Webhook payload example
{
  "event": "verification_completed",
  "transaction_id": "tx123",
  "status": "APPROVED",
  "confidence": 0.95,
  "risk_level": "LOW",
  "timestamp": "2024-01-15T10:30:00Z",
  "verification_time": 45
}
```

## Best Practices

### Monitoring

1. **Set Up Alerts**: Configure alerts for high rejection rates
2. **Monitor Performance**: Track verification times and throughput
3. **Review Logs**: Regularly check verification logs
4. **Validate Configuration**: Ensure security settings are optimal

### Security

1. **Regular Audits**: Audit verification decisions periodically
2. **Update Blacklists**: Keep address blacklists current
3. **Review Thresholds**: Adjust risk thresholds based on usage
4. **Incident Response**: Have procedures for security alerts

### Performance

1. **Optimize Timeouts**: Set appropriate verification timeouts
2. **Monitor Resources**: Track CPU and memory usage
3. **Scale Appropriately**: Add capacity during high-load periods
4. **Cache Results**: Enable caching for improved performance

## Advanced Usage

### Custom Verification Rules

```bash
# Add custom verification rule
navalabs arbiter rules add \
  --name "high_value_check" \
  --condition "amount > 10000" \
  --action "require_manual_approval"

# List custom rules
navalabs arbiter rules list

# Disable rule
navalabs arbiter rules disable high_value_check
```

### Integration with External Tools

```bash
# Configure MythX integration
navalabs arbiter integrations configure mythx \
  --api-key $MYTHX_API_KEY \
  --timeout 60

# Enable Slither analysis
navalabs arbiter integrations enable slither

# Configure threat intelligence
navalabs arbiter integrations configure chainalysis \
  --api-key $CHAINALYSIS_API_KEY
```

## Maintenance

### Regular Maintenance Tasks

```bash
# Clean up old verification records
navalabs arbiter cleanup --older-than 90d

# Update verification databases
navalabs arbiter update databases

# Rotate PGP keys
navalabs arbiter keys rotate

# Health check
navalabs arbiter health-check
```

### Backup and Recovery

```bash
# Backup configuration
navalabs arbiter backup config > arbiter-backup.yaml

# Backup verification database
navalabs arbiter backup database > verification-backup.sql

# Restore from backup
navalabs arbiter restore config < arbiter-backup.yaml
```

## Next Steps

After mastering Arbiter Agent usage:

1. **[Configuration](./configuration.md)**: Advanced configuration options
2. **[Escrow System](./escrow.md)**: Understanding the escrow process
3. **[Security](../security/overview.md)**: Comprehensive security guide
4. **[Integration](../integration/overview.md)**: System integrations
5. **[Examples](../examples/overview.md)**: Practical usage examples

## Support

For help with the Arbiter Agent:
- **Documentation**: Security verification guides
- **Community**: Security-focused discussions
- **Security Team**: Direct security support
- **Training**: Security best practices training 