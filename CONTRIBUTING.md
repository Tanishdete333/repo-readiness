
# Contributing to repo-readiness

Thanks for your interest in contributing!

## Setup

1. Fork the repository.
2. Clone your fork.
3. Install dependencies:

   ```bash
   npm install
   ```

## Contribution workflow

1. Create a branch:

   ```bash
   git checkout -b my-change
   ```

2. Make your changes.
3. Commit your changes with a clear commit message.
4. Push your branch.
5. Open a pull request against the main repository.

## Testing

Run the test suite before submitting your changes:

```bash
npm test
```

Run the CLI to verify the changes:

```bash
node bin/index.js check
```

## Pull requests

- Describe what you changed and why.
- Mention any related issue.
- Explain how you tested your changes.
- Update documentation when necessary.
