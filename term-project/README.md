# Term Project Written Report

The implementation of this project can be found here:
https://github.com/njbooher/coms5540/tree/main/term-project

## Problem Definition

The cost of complete sequencing of a human genome has dropped sharply in the last decade. For example, some providers offer sequencing with raw data access for a few hundred dollars. Users may be interested in exploring this data with available tools, but be hesistant about storing that data with a third party. This project explores decoupling the storage of this data from the applications that access it.

## Conceptual Design

At a high level, genetic analysis requires 3 types of tools:

1. A storage medium for sequencing data
2. An editor for annotating that data with features
3. A viewer for displaying the data and annotations in useful ways

Numerous existing projects handle 2 and 3, and there already exist projects that combine them all into one platform \(e.g. [Galaxy](https://galaxyproject.org/)).

The [Solid project](https://solidproject.org/) aims to provide a means for people to have control over their data, and in principle could serve as a storage medium for sequencing data. However, it has been relatively overlooked by existing sequence analysis tools and needs to be integrated with them before it becomes useful for this purpose.

In this project I:

1. Demonstrate how to set up a basic Solid pod with sample data for bacterial genomes.
2. Implement a simple [BED File](https://en.wikipedia.org/wiki/BED_\(file_format\)) editor for annotating that data.
3. Implement a plugin that enables the popular [JBrowse](https://jbrowse.org/jb2/) genome browser to read and display this data from the Solid pod.

## Implementation Description

More detailed information is provided in the `README.md` of each directory.

### Solid server

The Solid pod is implemented by the [Community Solid Server](https://communitysolidserver.github.io/CommunitySolidServer/latest/).

The `solid` directory contains the necessary configuration files and sample data. 

The Solid server also provides authentication and authorization to secure access to the sample data.

### BED File Editor

The `bed-editor` directory contains a very simple BED file editor based on the [solid-rest-api](https://github.com/0dataapp/hello/tree/main/solid/solid-rest-api) demo project. It can handle modifications to a single file in a single Solid pod, assumes it is the only app editing the file, and doesn't attempt to handle concurrent modifications. 

The app is implemented entirely in client-side javascript, but is served by a node webserver as suggested by `solid-rest-api`.

### Genome Browser

The `jbrowse` directory contains an installation of [JBrowse](https://jbrowse.org/jb2/) 4.3.0 and configuration for loading sample data from the `solid` server. This app is entirely client-side javascript, but is served by a node webserver for convenience.

All data displayed by JBrowse is loaded from the Solid server with an authenticated user session.

The `jbrowse-solid-auth` directory implements a plugin that the `jbrowse` installation uses to authenticate with the `solid` server. In normal operation, it isn't needed as `jbrowse/solid_auth_plugin.js` contains a pre-built copy of the plugin.

## User Guide

### Requirements

You will need cli access to [podman](https://podman.io/) or [docker](https://www.docker.com/products/docker-desktop/), and a web browser running on the same host as the container. All included scripts assume you're using podman. You may need to tweak them for docker.

### Usage Instructions
Instructions for using each component are given in the `README.md` file of the respective directories.

The intended order for starting the components is:

1. `solid` server
2. `jbrowse` viewer
3. `bed-editor` editor.

The `jbrowse-solid-auth` directory is not needed for normal operation.

## Self-Evaluation

This project successfully accomplishes the goals of:

1. Storing genome sequencing data on a user-controlled medium (`solid` server)
2. Providing an editor for creating and storing annotations of that data on the user-controlled medium (`bed-editor` app)
3. Providing a viewer that loads the data and annotations from the user-controlled medium (`jbrowse` app and plugin)

The BED file editor has the known limitation that it only allows editting a specific BED file in one of the two sequence directories.

This configuration has not been tested for storing data across multiple different pods.

**Do not use this configuration to create a deployment reachable from the public internet. It is only suitable for use in a development environment.**

## References

1. [Solid Project - About Solid](https://solidproject.org/about)
  
   A short introduction to the motivation and basic architecture of Solid.

2. [Community Solid Server - Documentation](https://communitysolidserver.github.io/CommunitySolidServer/7.x/)

   Documentation for the open-source Community Solid Server.

3. [Solid Hello World](https://github.com/0dataapp/hello/tree/main/solid/solid-rest-api) (REST API)

   Source of the start application that `bed-editor` is based on.

4. [JBrowse](https://jbrowse.org/jb2/)

   Information about the JBrowse genome browser.

5. [JBrowse OAuth Model](https://github.com/GMOD/jbrowse-components/tree/v4.3.0/plugins/authentication/src/OAuthModel)

   Information about the built-in JBrowse OAuth plugin that `jbrowse-solid-auth` is based on.
