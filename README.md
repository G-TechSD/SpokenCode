# Speech → Code Translator

Translate human speech into code expressions. Not code generation - **semantic translation**.

Like Google Translate, but the target language is code.

## What It Does

You say: **"I went outside"**

It outputs:
```python
# Python
user.location = Location.OUTSIDE
```
```javascript
// JavaScript
user.moveTo(Outside)
```
```
// Algebraic
location := OUTSIDE
```
```sql
-- SQL
UPDATE users SET location = 'OUTSIDE' WHERE id = current_user
```
```
// Logic
location(user, outside) ∧ ¬location(user, inside)
```

## Why?

This is a science experiment exploring:
- How human language maps to computational structures
- The gap between natural language and formal languages
- What meaning looks like when expressed as code

## Quick Start

```bash
# No dependencies needed!
node server.js

# Open http://localhost:8080
# Click the mic, speak naturally
```

## Requirements

- **Chrome or Edge** (for Web Speech API)
- **Local LLM** running at `192.168.245.155:1234` (LM Studio compatible)

## How It Works

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Your Voice │────▶│ Web Speech  │────▶│  Local LLM  │
│             │     │    API      │     │             │
└─────────────┘     └─────────────┘     └─────────────┘
                                               │
                                               ▼
                    ┌─────────────────────────────────┐
                    │  Code Translations:             │
                    │  • Python                       │
                    │  • JavaScript                   │
                    │  • Algebraic                    │
                    │  • SQL                          │
                    │  • Predicate Logic              │
                    └─────────────────────────────────┘
```

1. **Web Speech API** transcribes your voice to text
2. **Local LLM** translates the meaning into code expressions
3. **Multiple formats** show different ways to express the same semantics

## Examples

| You Say | Code Translation |
|---------|------------------|
| "I'm feeling tired" | `user.energy = LOW` |
| "The temperature is rising" | `temp += delta` |
| "She gave him the book" | `transfer(book, from=she, to=him)` |
| "Three people arrived" | `visitors.count += 3` |
| "The meeting was cancelled" | `meeting.status = CANCELLED` |
| "If it rains, I'll stay home" | `if weather.rain: location = HOME` |

## Configuration

Edit `index.html` to change the LLM endpoint:
```javascript
const LLM_URL = 'http://your-llm-server:1234/v1/chat/completions'
```

## Privacy

- All processing happens locally
- Voice data goes to browser's speech API (Google's servers for Chrome)
- LLM translation uses your local server
- No data leaves your network (except speech recognition)

## Ideas for Expansion

- [ ] Add more target languages (Rust, Go, Haskell)
- [ ] Type annotations
- [ ] Context awareness (remember previous statements)
- [ ] Export as actual runnable code
- [ ] Reverse translation (code → speech)

---

A science experiment by [G-Tech SD](https://gtechsd.com)
