# Self-contained Docker demo

The published container is a disposable, fully offline demonstration of the
expense tracker. It runs the production Next.js application and a MongoDB
Community Server process inside one container. No Atlas account, Heroku
configuration, mounted content, or internet access is required after pulling
the image.

The embedded MongoDB database begins empty in a newly created container. Create
an account, sign in, and add transactions through the normal application flow.
Container data is intentionally ephemeral unless you explicitly preserve the
container writable layer.

## Run from GHCR

```bash
docker pull ghcr.io/amrabdelhalim-labs/web-expensetracker-e1:v1.1.1
docker run --rm -p 3000:3000 \
  ghcr.io/amrabdelhalim-labs/web-expensetracker-e1:v1.1.1
```

Open <http://localhost:3000>.

The image contains a fixed demo-only JWT secret. It is suitable only for this
empty, local demonstration and must never be used for a production deployment
or with real user data.

## Architecture support

The release manifest contains native images for:

- `linux/amd64`
- `linux/arm64`

Docker automatically pulls the matching image for the host architecture.


For automatic port selection and browser launch, see [the zero-config launcher guide](./LAUNCHER.md).
