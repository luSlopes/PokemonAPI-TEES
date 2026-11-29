# topicos_eng_software

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

To run without PostgreSQL, using the mocked in-memory repositories for trainers
and captures:

```bash
DATABASE_PROVIDER=memory bun run start
```

Mocked users: `ash` and `misty`, both with password `mock123`.

This project was created using `bun init` in bun v1.3.14. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
