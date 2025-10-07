# Memory & Token Optimization Guide

## How Memory Works in This Chatbot

### Memory System:
1. **Conversation History**: Stored in `conversationMemory` Map
2. **Each session** stores:
   - Model instance
   - Message history (user + assistant messages)
   - Message counter

### Token-Saving Optimizations:

#### 1. **Limited History (MAX_HISTORY_MESSAGES = 10)**
- Keeps only last **10 exchanges** (20 messages total)
- Automatically trims older messages when limit exceeded
- **Saves tokens**: Older conversations don't consume tokens forever

#### 2. **Clear Chat Function**
- **Deletes entire session** from memory
- **Confirms deletion** with console log
- **Returns count** of messages cleared
- Next message starts fresh chat (saves tokens)

#### 3. **Efficient History Management**
- History manually tracked and trimmed
- Each API call sends only relevant context
- Console logs when history is trimmed

## Token Usage Breakdown:

### Without Optimization (Old Code):
```
Message 1:  2 messages sent → ~100 tokens
Message 5:  10 messages sent → ~500 tokens
Message 20: 40 messages sent → ~2000 tokens ❌ EXPENSIVE
```

### With Optimization (New Code):
```
Message 1:  2 messages sent → ~100 tokens
Message 5:  10 messages sent → ~500 tokens
Message 20: 20 messages sent → ~1000 tokens ✅ SAVES 50%
```

## Configuration:

Change history limit in `server.js:18`:
```javascript
const MAX_HISTORY_MESSAGES = 10; // Adjust this number
```

**Recommendations:**
- `5` = Very short memory, cheapest
- `10` = Good balance (default)
- `20` = Long memory, more expensive
- `50+` = Very expensive, not recommended

## Monitoring:

### Backend Console Logs:
```bash
# When history is trimmed:
Trimmed history for session session_1234 to 20 messages

# When chat is cleared:
Cleared session session_1234: { existed: true, messagesCleared: 18 }
```

### Response includes:
```json
{
  "reply": "...",
  "sessionId": "session_1234",
  "historyLength": 12,
  "historySize": 12
}
```

## Testing Clear Chat:

1. Send several messages
2. Click "Clear Chat" button
3. Check backend console - should show:
   ```
   Cleared session session_xyz: { existed: true, messagesCleared: X }
   ```
4. Send new message - starts fresh conversation

## Cost Savings:

**Example conversation with 100 messages:**

| Setting | Messages Sent | Tokens Used | Cost Savings |
|---------|--------------|-------------|--------------|
| No limit | ~5,050 msgs | ~252,500 tokens | 0% (baseline) |
| Limit 20 | ~2,100 msgs | ~105,000 tokens | 58% saved ✅ |
| Limit 10 | ~1,100 msgs | ~55,000 tokens | 78% saved ✅✅ |

**Current setting saves ~78% of tokens on long conversations!**
