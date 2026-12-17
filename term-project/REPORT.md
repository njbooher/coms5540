# Storage of DNA Sequencing Data in Solid

The implementation of this project can be found here:

https://github.com/njbooher/coms5540/tree/fc75dc78e54c6159305e1407c7a91496f2d0e157/term-project

## Problem Definition

The cost of complete sequencing of a human genome has dropped sharply in the last decade. Some providers offer sequencing with raw data access for a few hundred dollars. 

At a high level, genetic analysis requires 3 types of tools:

1. A storage medium for sequencing data
2. An editor for annotating that data with features
3. A viewer for displaying the data and annotations in useful ways

Numerous projects are available for each of these, and some projects combine them all into one platform \(e.g. [Galaxy](https://galaxyproject.org/)).

The [Solid project](https://solidproject.org/) aims to provide a means for people to have control over their data, and in principle could serve as a storage medium for sequencing data. However, it has been relatively overlooked by existing sequence analysis tools and needs to be integrated with them before it becomes useful for this purpose.

## Conceptual Design

To demonstrate that Solid can be used to store sequence data, I:

1. Demonstrate how to set up a basic Solid pod with sample data for bacterial genomes.
2. Implement a simple [BED File](https://en.wikipedia.org/wiki/BED_\(file_format\)) editor for annotating that data.
3. Implement a plugin that enables the popular [JBrowse](https://jbrowse.org/jb2/) genome browser to read and display this data from the Solid pod.

Components 2 and 3 do not interact directly with each other. They authenticate with the Solid server and read data from and write data to the Solid pod.

## Implementation Description

More detailed information is provided in the `README.md` of each directory.

### Solid server

The Solid pod is implemented by the [Community Solid Server](https://communitysolidserver.github.io/CommunitySolidServer/latest/).

The `solid` directory contains the necessary configuration files and sample data. 

The Solid server also provides authentication and authorization to secure access to the sample data.

### BED File Editor

The `bed-editor` directory contains a very simple BED file editor based on the [solid-rest-api](https://github.com/0dataapp/hello/tree/main/solid/solid-rest-api) demo project. It can handle modifications to a single file in a single Solid pod, assumes it is the only app editing the file, and doesn't attempt to handle concurrent modifications. 

The  app is entirely client-side javascript, but is served by a node webserver for convenience.

### Genome Browser

The `jbrowse` directory contains an installation of [JBrowse](https://jbrowse.org/jb2/) 4.3.0 and configuration for loading sample data from the `solid` server. This app is entirely client-side javascript, but is served by a node webserver for convenience.

All data displayed by JBrowse is loaded from the Solid server with an authenticated user session.

The `jbrowse-solid-auth` directory implements a plugin that the `jbrowse` installation uses to authenticate with the `solid` server. In normal operation, it isn't needed as `jbrowse/solid_auth_plugin.js` contains a pre-built copy of the plugin.

## Self-Evaluation

This project successfully accomplishes the goals of:

1. Storing genome sequencing data on a user-controlled medium (`solid` server)
2. Providing an editor for creating and storing annotations of that data on the user-controlled medium (`bed-editor` app)
3. Providing a viewer that loads the data and annotations from the user-controlled medium (`jbrowse` app and plugin)

The BED file editor has the known limitation that it only allows editting a specific BED file in one of the two sequence directories.

This configuration has not been tested for storing data across multiple different pods.

**Do not use this configuration to create a deployment reachable from the public internet. It is only suitable for use in a development environment.**

## User Guide

### Requirements

You will need cli access to [podman](https://podman.io/) or [docker](https://www.docker.com/products/docker-desktop/), and a web browser running on the same host as the container. All included scripts assume you're using podman. You may need to tweak them for docker.

The intended order for starting the components is:

1. Solid server (`solid` directory)
2. JBrowse viewer (`jbrowse` directory)
3. BED Editor (`bed-editor` directory)

The `jbrowse-solid-auth` directory is not needed for normal operation.

### solid

Provides a deployment of the [Community Solid Server](https://communitysolidserver.github.io/CommunitySolidServer/7.x/) v7.3.1 and pre-populates it with sample data for bacterial genomics.

#### First-Time Initialization

This section should only need to be done once.

From a terminal open to the `solid` directory, ensure you have the `node:26-slim` container available by running:

```bash
podman pull node:26-slim
```

Then run the following to start the Solid server initilization container:

```bash
bash scripts/host/start-init-container.sh
```

When prompted to install a package, answer yes, then wait until you see `Listening to server at http://localhost:3000/` in the log output.

The initialization is now complete. Do CTRL+C to quit the process and exit the container.

#### Start Server

After initialization, from a terminal open to the `solid` directory, you can start the server with:

```bash
bash scripts/host/start-server-container.sh
```

When prompted to install a package, answer yes.

#### Use App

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

![Solid Account Page](./images/solid-account-page.png)

### jbrowse2

Provides a deployment of [JBrowse](https://jbrowse.org/jb2/) 4.3.0 and configuration integrating with the `solid` server.

`webroot/solid_auth_plugin.js` is a copy of `jbrowse-solid-auth/dist/out.js`.

#### Start Server

First, ensure that the `solid` server is running by following that section of the guide.

Next, from a terminal open to the `jbrowse2` directory, you can start the server with:

```bash
bash scripts/host/start-server-container.sh
```

When prompted to install a package, answer yes.

#### Use App

In your browser, navigate to

```
http://localhost:5000/
```

You should see something like this:

![JBrowse Start Page](./images/jbrowse-start.png)

Click 'Launch View'. The browser will attempt to open a consent popup for the Solid server.

![JBrowse Auth Page](./images/jbrowse-auth.png)

Click Authorize. 

Now, back in the main window, click the 'Open' button. You should see something like this:

![JBrowse Empty Tracks](./images/jbrowse-empty-tracks.png)

Click the `Open Track Selector` button to show the list of available tracks.

![JBrowse Available Tracks](./images/jbrowse-available-tracks.png)

Check all three boxes.

![JBrowse Tracks Selected](./images/jbrowse-tracks-selected.png)

All of the data displayed has been loaded from Solid server.

Further instructions for using JBrowse are available [here](https://jbrowse.org/jb2/docs/user_guides/basic_usage/).

To edit features included in the 'PXO99A Features' track, proceed to the [BED Editor walkthrough](../jbrowse2/README.md).

### bed-editor

Reads and writes a BED file stored in a Solid pod. The app is based on the [solid-rest-api](https://github.com/0dataapp/hello/tree/main/solid/solid-rest-api) demo project

#### Start Server

First, ensure that the `solid` server is running by following that section of the guide.

Next, from a terminal open to the `bed-editor` directory, you can start the server with:

```bash
bash scripts/host/start-server-container.sh
```

When prompted to install a package, answer yes.

#### Use App

In your browser, navigate to

```
http://localhost:7000/
```

You should see something like this:

![BED Editor Start Page](./images/bed-editor-start.png)

Click 'Log in with Solid'. The browser will redirect to an authorization page for the Solid server.

![BED Editor Auth Page](./images/bed-editor-auth.png)

Click Authorize. 

You will be redirected back to the app and should see something like this:

![BED Editor Interface](./images/bed-editor-interface.png)

The list of features has been loaded from the Solid pod, specifically the `pxo99a/pxo99a.txt' file.

Clicking the 'Delete' button next to a feature will remove feature from display and from that file. If you reload the JBrowse page, the feature should also have been removed from the 'PXO99A Features' track.

Clicking the 'Create new feature' button will open a series of prompts to collect the information for a new feature. When complete, it will be added to the end of the features list. If you reload the JBrowse page, the feature should also now appear as part of the 'PXO99A Features' track.

## References

1. [Solid Project - About Solid](https://solidproject.org/about)
  
   A short introduction to the motivation and basic architecture of Solid.

2. [Community Solid Server - Documentation](https://communitysolidserver.github.io/CommunitySolidServer/7.x/)

   Documentation for the open-source Community Solid Server.

3. [Solid OIDC Primer](https://solidproject.org/TR/oidc-primer)

   Explains how authentication, WebIDs, identity providers, client applications, and Solid storage fit together.

4. [Solid Hello World](https://github.com/0dataapp/hello/tree/main/solid/solid-rest-api) (REST API)

   Source of the start application that `bed-editor` is based on.

5. [JBrowse](https://jbrowse.org/jb2/)

   Information about the JBrowse genome browser.

6. [JBrowse OAuth Model](https://github.com/GMOD/jbrowse-components/tree/v4.3.0/plugins/authentication/src/OAuthModel)

   Information about the built-in JBrowse OAuth plugin that `jbrowse-solid-auth` is based on.

