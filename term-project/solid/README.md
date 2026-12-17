# solid

Provides a deployment of the [Community Solid Server](https://communitysolidserver.github.io/CommunitySolidServer/7.x/) v7.3.1 and pre-populates it with sample data for bacterial genomics.

## First-Time Initialization

This section should only need to be done once.

From a terminal open to this directory, ensure you have the `node:26-slim` container available by running:

```bash
podman pull node:26-slim
```

Then run the following to start the Solid server initilization container:

```bash
bash scripts/host/start-init-container.sh
```

When prompted to install a package, answer yes, then wait until you see `Listening to server at http://localhost:3000/` in the log output.

The initialization is now complete. Do CTRL+C to quit the process and exit the container.

## Start Server

After initialization, from a terminal open to this directory, you can start the server with:

```bash
bash scripts/host/start-server-container.sh
```

When prompted to install a package, answer yes.

## Use App

In your browser, navigate to

```
http://localhost:3000/.account/
```

Log in with the pre-populated account credentials:

```
Email: hello@example.com
Password: password
```

If you see something like this, you are ready to [start JBrowse](../jbrowse2/README.md).

![Solid Account Page](../images/solid-account-page.png)

