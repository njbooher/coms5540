# solid

Start the server container with

```
podman pull node:26-slim
podman network create solid-term-project
podman run -it --rm \
    --no-hosts \
    --name solid-server \
    --network solid-term-project \
    -p 3000:3000 \
    -v ./config:/opt/solid-config:Z \
    -v ./storage:/opt/solid-storage:Z \
    --entrypoint bash \
    node:26-slim
```

In the container, start the server with

```
npx @solid/community-server \
    --loggingLevel debug \
    --config /opt/solid-config/config.json \
    --rootFilePath /opt/solid-storage \
    --baseUrl http://localhost:3000/
```



