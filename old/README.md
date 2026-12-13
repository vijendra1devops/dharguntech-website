# DhargunTech Consultant — website

Single-page marketing site for DhargunTech Consultant's freelance services:

- **Application managed services** — support, releases, patching, performance
- **Cloud infrastructure managed services** — Azure, AWS, and GCP, built as code
- **Operations management & DevOps** — CI/CD, automation, monitoring, alerting, observability

Pure HTML, CSS, and JavaScript. No build step and no framework. Served by a hardened, non-root nginx container.

## Project structure

```
.
├── index.html      # The whole site (markup, styles, scripts)
├── nginx.conf      # nginx server config: security headers, gzip, caching, /healthz
├── Dockerfile      # nginx-unprivileged image, port 8080
├── .dockerignore
└── README.md
```

## Before you publish

Update these placeholders in `index.html`:

| What | Where |
|---|---|
| Contact email | `CONTACT_EMAIL` constant in the `<script>` block, and the `mailto:` link in the contact section |
| WhatsApp / phone | `https://wa.me/910000000000` link in the contact section |
| LinkedIn URL | `https://www.linkedin.com/` link in the contact section |
| Brand name | Search for `DhargunTech` if you want a different spelling |

The contact form opens the visitor's email client with the enquiry pre-filled (`mailto:`). To collect submissions without an email client, point the form at a service such as Formspree, Web3Forms, or an Azure Function / AWS Lambda endpoint.

## Run locally

Without Docker — just open the file:

```bash
# any static server works
python3 -m http.server 8080
# then browse http://localhost:8080
```

With Docker:

```bash
docker build -t dharguntech-website:latest .
docker run -d --name dharguntech -p 8080:8080 dharguntech-website:latest
# browse http://localhost:8080
# health check: curl http://localhost:8080/healthz
```

Stop and remove:

```bash
docker rm -f dharguntech
```

## Deploy

The image listens on **8080** and exposes **/healthz** for probes.

### Azure — Web App for Containers

```bash
az acr build -r <acrName> -t dharguntech-website:v1 .
az webapp create -g <rg> -p <appServicePlan> -n <appName> \
  -i <acrName>.azurecr.io/dharguntech-website:v1
az webapp config appsettings set -g <rg> -n <appName> --settings WEBSITES_PORT=8080
```

Alternative: Azure Static Web Apps (upload `index.html` only, no container needed).

### AWS — App Runner

```bash
aws ecr create-repository --repository-name dharguntech-website
docker tag dharguntech-website:latest <acct>.dkr.ecr.<region>.amazonaws.com/dharguntech-website:v1
docker push <acct>.dkr.ecr.<region>.amazonaws.com/dharguntech-website:v1
# Create an App Runner service from the ECR image, port 8080, health check path /healthz
```

Alternative: S3 static website + CloudFront.

### Google Cloud — Cloud Run

```bash
gcloud run deploy dharguntech-website \
  --source . --region asia-south1 --port 8080 --allow-unauthenticated
```

Alternative: Firebase Hosting.

### Kubernetes (AKS / EKS / GKE)

```yaml
containers:
  - name: web
    image: <registry>/dharguntech-website:v1
    ports: [{ containerPort: 8080 }]
    readinessProbe: { httpGet: { path: /healthz, port: 8080 } }
    livenessProbe:  { httpGet: { path: /healthz, port: 8080 } }
    securityContext: { runAsNonRoot: true, allowPrivilegeEscalation: false }
```

## CI/CD (optional) — GitHub Actions

`.github/workflows/docker.yml`:

```yaml
name: build-image
on:
  push: { branches: [main] }
jobs:
  build:
    runs-on: ubuntu-latest
    permissions: { contents: read, packages: write }
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/${{ github.repository }}:${{ github.sha }}
```

## Customising

- **Colours** — edit the CSS variables in `:root` at the top of `index.html`.
- **Services, tech tags, engagement models** — plain HTML sections with `id`s: `services`, `clouds`, `operations`, `engagement`, `contact`.
- **Live console demo** in the hero — edit the `events` array in the script block.
- Fonts load from Google Fonts; remove the `<link>` tags to use system fonts only.
