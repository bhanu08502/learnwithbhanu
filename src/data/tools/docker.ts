import type { Tool } from '../materials';
import { item } from './item';

export const docker: Tool = {
  slug: 'docker',
  name: 'Docker',
  logo: 'docker',
  desc: 'Packages an application and its dependencies into a portable image that runs the same way on any machine.',
  overview:
    'Docker solves "it works on my machine". You package your app together with its runtime, libraries and config into an image. That image runs as a container: an isolated process that behaves the same on a laptop, a CI runner or a production server. Containers start in seconds and share the host\'s kernel, so they are much lighter than virtual machines.',
  howItWorks: [
    'A Dockerfile lists the steps to build your app: start from a base image, copy code, install dependencies, set the start command.',
    'docker build runs those steps and saves each one as a cached, read-only layer. Together the layers make an image.',
    'docker push uploads the image to a registry such as Docker Hub, ECR, ACR or Artifact Registry.',
    'docker run (or Kubernetes) pulls the image and starts a container, adding a thin writable layer on top.',
    'Linux namespaces isolate what the container can see, and cgroups limit how much CPU and memory it can use.',
  ],
  concepts: ['Image: immutable build artifact', 'Container: running instance of an image', 'Dockerfile: build instructions', 'Layers: cached, reusable build steps', 'Registry: image storage (Docker Hub, ECR…)'],
  install: [
    { platform: 'macOS (Homebrew)', command: 'brew install --cask docker' },
    { platform: 'Linux', command: 'curl -fsSL https://get.docker.com | sh' },
    { platform: 'Windows', command: 'winget install Docker.DockerDesktop' },
  ],
  commands: ['docker build -t app .', 'docker run -p 8080:80 app', 'docker ps', 'docker exec -it <id> sh', 'docker compose up -d'],
  bestPractices: [
    'Use small, trusted base images (slim, distroless or Alpine) and pin them by version or digest.',
    'Use multi-stage builds so compilers and build tools never reach the final image.',
    'Order Dockerfile steps from least to most frequently changing, so the layer cache works.',
    'Run as a non-root user, and never bake secrets into images.',
    'Add a .dockerignore to keep .git, node_modules and local files out of the build.',
    'Scan images for vulnerabilities (for example with Trivy) in CI before pushing.',
  ],
  services: [
    {
      label: 'Images & builds',
      items: [
        item('Image', 'A read-only package of your app, its runtime and its files, made of layers.', 'The thing you build once and run everywhere.', 'docker images\ndocker image inspect nginx:1.27'),
        item('Dockerfile', 'A text file of build instructions.', 'Describing how to build your app\'s image.', 'FROM node:22-slim\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nUSER node\nCMD ["node", "server.js"]'),
        item('Layers and cache', 'Each instruction creates a layer; unchanged layers are reused on rebuild.', 'Fast builds: copy dependency files before source code.', 'docker build --no-cache -t app .  # ignore the cache'),
        item('Multi-stage build', 'Builds in one stage and copies only the result into a clean final stage.', 'Tiny production images without build tools.', 'FROM golang:1.23 AS build\nRUN go build -o /app .\n\nFROM gcr.io/distroless/static\nCOPY --from=build /app /app\nENTRYPOINT ["/app"]'),
        item('Tags and digests', 'A tag is a movable name (app:1.4); a digest is the exact content hash.', 'Versioning releases, and pinning exactly what runs in production.', 'docker tag app:latest registry.example.com/app:1.4.0\ndocker pull nginx@sha256:<digest>'),
        item('BuildKit and buildx', 'The modern build engine, with parallel steps, cache mounts and multi-platform builds.', 'Building amd64 and arm64 images in one go.', 'docker buildx build --platform linux/amd64,linux/arm64 -t app:1.0 --push .'),
        item('.dockerignore', 'Lists files to leave out of the build context.', 'Smaller, faster and safer builds.', '.git\nnode_modules\n*.env'),
        item('ENTRYPOINT vs CMD', 'ENTRYPOINT is the program to run; CMD supplies default arguments.', 'Making an image behave like a command-line tool.', 'ENTRYPOINT ["curl"]\nCMD ["--help"]'),
        item('Build args and secrets', 'ARG passes build-time values; --secret mounts a secret only during one step.', 'Using a private package token without leaving it in the image.', 'RUN --mount=type=secret,id=npm npm ci\ndocker build --secret id=npm,src=$HOME/.npmrc .'),
      ],
    },
    {
      label: 'Containers',
      items: [
        item('Container', 'A running instance of an image, isolated from other processes.', 'Running your app, a database or a one-off tool.', 'docker run -d --name web -p 8080:80 nginx'),
        item('Lifecycle', 'Containers are created, started, stopped and removed.', 'Managing what is running on a host.', 'docker ps -a\ndocker stop web && docker rm web'),
        item('exec and logs', 'Run a command inside a running container, or read its output.', 'Debugging a misbehaving container.', 'docker exec -it web sh\ndocker logs -f --tail 100 web'),
        item('Environment variables', 'Pass configuration into a container at run time.', 'Same image, different settings per environment.', 'docker run --env-file .env -e LOG_LEVEL=debug app'),
        item('Resource limits', 'Cap the memory and CPU a container may use.', 'Stopping one container from starving the host.', 'docker run --memory 512m --cpus 1.5 app'),
        item('Restart policies', 'Restart a container automatically when it exits or the host reboots.', 'Simple single-host services.', 'docker run -d --restart unless-stopped app'),
        item('Health checks', 'A command Docker runs to decide whether the container is healthy.', 'Detecting a hung app that is still running.', 'HEALTHCHECK CMD curl -f http://localhost:8080/health || exit 1'),
      ],
    },
    {
      label: 'Storage & networking',
      items: [
        item('Volumes', 'Docker-managed storage that outlives the container.', 'Database files and other data you must keep.', 'docker volume create pgdata\ndocker run -v pgdata:/var/lib/postgresql/data postgres:17'),
        item('Bind mounts', 'Mounts a folder from the host into the container.', 'Live-editing code during local development.', 'docker run -v "$PWD":/app -w /app node:22 npm test'),
        item('Port publishing', 'Maps a host port to a container port.', 'Reaching a container from your browser or other machines.', 'docker run -p 127.0.0.1:5432:5432 postgres:17'),
        item('Networks', 'Virtual networks; containers on the same user-defined network reach each other by name.', 'An app container talking to its database container.', 'docker network create appnet\ndocker run -d --network appnet --name db postgres:17'),
      ],
    },
    {
      label: 'Compose & registries',
      items: [
        item('Docker Compose', 'Defines a multi-container app (app, database, cache) in one YAML file.', 'Local development environments and simple deployments.', 'services:\n  web:\n    build: .\n    ports: ["8080:8080"]\n    depends_on: [db]\n  db:\n    image: postgres:17\n    volumes: [pgdata:/var/lib/postgresql/data]\nvolumes:\n  pgdata:'),
        item('compose commands', 'Start, stop, rebuild and inspect the whole stack at once.', 'Day-to-day local development.', 'docker compose up -d --build\ndocker compose logs -f web\ndocker compose down -v'),
        item('Registry', 'A server that stores and serves images.', 'Sharing images between CI and your clusters.', 'docker login registry.example.com\ndocker push registry.example.com/app:1.4.0'),
        item('Cloud registries', 'Amazon ECR, Azure Container Registry, Google Artifact Registry, GitHub Container Registry.', 'Private images close to where they run.', 'aws ecr get-login-password | docker login --username AWS --password-stdin <acct>.dkr.ecr.us-east-1.amazonaws.com'),
      ],
    },
    {
      label: 'Security & housekeeping',
      items: [
        item('Non-root user', 'Runs the app as an unprivileged user inside the container.', 'Limiting damage if the app is compromised.', 'RUN useradd -r app\nUSER app'),
        item('Image scanning', 'Finds known CVEs in OS packages and libraries.', 'Blocking vulnerable images in CI.', 'docker scout cves app:1.4.0\ntrivy image app:1.4.0'),
        item('Image signing', 'Signs images so clusters can verify where they came from.', 'Supply-chain security.', 'cosign sign registry.example.com/app@sha256:<digest>'),
        item('Clean-up', 'Removes stopped containers, unused images, networks and build cache.', 'Reclaiming disk space on build hosts.', 'docker system df\ndocker system prune -a --volumes'),
        item('OCI standard', 'The open format for images and runtimes, so images also run on containerd, Podman and Kubernetes.', 'Not being locked into one container tool.', 'podman run -p 8080:80 docker.io/library/nginx'),
      ],
    },
  ],
};
