# bed-editor

Reads and writes bed files for display on jbrowse

Borrows extensively from https://github.com/0dataapp/hello/tree/main/solid/solid-rest-api

## Start Container

First, ensure that the `solid` server is running by following the README in that directory.

Then start the server container with

```
podman run -it --rm \
    --no-hosts \
    --name bed-editor-server \
    -p 7000:7000 \
    -v ./webroot:/opt/bed-editor-webroot:Z \
    --entrypoint bash \
    node:24-slim
```

If you use docker rather than podman, you may need to tweak that command a bit.

## Start Server

In the container, start the server with

```
cd  /opt/bed-editor-webroot
npx vite .
```

## Use App

In your browser, navigate to

```
http://localhost:7000/
```

When you click the Login buttton you will be redirected to the Solid server to authenticate.

If you did not previously authenticate with the Solid pod prior, the credentials you will need are:

```
Email: hello@example.com
Password: password
```