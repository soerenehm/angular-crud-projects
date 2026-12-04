# CRUD Application for Project Administration.

Angular 22 Project to create, read, update and delete IT projects.

Changes made in the app, including registered users, are only temporary. They are lost when the docker container stops, and `db.json` stays unchanged.

## 1. Project Installation

Download and install [Node.js](https://nodejs.org/en/download/) (22.22.3+, 24.15.0+ or 26+) including `npm` as package manager.

Run `npm install` inside project folder to install all dependencies.

## 2. Project Start 

Executing script `./start.sh` starts following: 

1. JSON Server docker image, REST API mocking based on plain JSON (https://github.com/typicode/json-server).

2. Angular Project

## 3. Project Stop

Typing `ctrl-c` stops the Angular project and the docker container. The container is not removed, the next `./start.sh` reuses it. To have it created again, e.g. after moving the project folder, run `docker rm json-server`.
