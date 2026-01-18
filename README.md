
# Textify Backend

The project is built using nestjs which includes the following
- REST API with [Prisma](https://www.prisma.io/) support 
- Docker environments (Dockerfile support and environment variables)
- Swagger documentation, [Joi](https://github.com/hapijs/joi) validation, Winston logger
- JWT Authentication
- Folder structure, code samples and best practices
- Email templates created using handlebars with AWS SES integration
- Stripe and VOIP integrations

## 1. Getting started

### 1.1 Requirements

Before starting, make sure you have at least these components on your workstation:

- An up-to-date release of [NodeJS](https://nodejs.org/) such as 18.x and NPM such as 9.x
- A database such as MySQL

[Docker](https://www.docker.com/) images can be built using the Dockerfile to start the server

### 1.2 Project configuration

Start by cloning this project on your workstation 

``` sh
git clone <project-repo>
```

The next thing will be to install all the dependencies of the project.

```sh
npm install
```

Once the dependencies are installed, you can now configure your project by creating a new `.env` file containing the environment variables used for development.

```
cp .env.example .env
vi .env
```

Populate the keys for the following configurations:
- Database - add the DATABASE_URL according to your own database setup
- AWS - add AWS access/secret keys with region and bucket name
- Stripe - add the API key and webhook secret
- VOIP - add VOIP auth token, login and secret

### 1.3 Launch and discover

You are now ready to launch the NestJS application using the commands below.

```sh
# For use in development environments only, perform a Prisma migration
npx prisma migrate deploy

# Launch the development server with the following command
npm run start
```

You can now head to `http://localhost:3000/api-docs` and see your API Swagger docs. 

## 2. Project structure

This project is made with a well-defined directory structure.

```sh
src/
├── app.module.ts
├── main.ts
│   ├── components/
│   │   ├──  dtos/ # The dtos to map data models
│   │   ├──  repositories/ # The repository service for calling prisma db functions
│   │   ├──  enums/ # For defining enums
│   │   ├──  components.controller.ts  # For defining routes
│   │   ├──  components.services.ts # For defining service functions
│   │   ├──  components.module.ts # For defining imports, providers etc
│   ├── common/  # The common module contains common dtos, interceptors, filters and utils
```

## 3. Default NPM commands

The NPM commands below are already included with this project and can be used to quickly run, build and format your project.

```sh
# Start the application using the transpiled NodeJS
npm run start

# Transpile the TypeScript files
npm run build

# Run the prisma migrations
npm run migrate

# Run prettier to format files
npm run format

# Lint the project files using TSLint
npm run lint
```

## 4. Production Deployment

### 4.1 Requirements

- You would require production env which can be found in the repository `production.env` that should only be used for production environments and be kept safe.
- A docker image that can be built using the Dockerfile

### 4.2 Uploading to AWS
- Upload `production.env` file to AWS S3 bucket `textify-prod-env`
- Upload docker image to `AWS ECR` using the following commands via CLI
```sh
# Retrieve an authentication token and authenticate your Docker client to your registry. Use the AWS CLI:
aws ecr get-login-password --region ca-central-1 | docker login --username AWS --password-stdin 348490511272.dkr.ecr.ca-central-1.amazonaws.com

# Build your Docker image using the following command. 
docker build -t textify-production .

# After the build completes, tag your image so you can push the image to this repository:
docker tag textify-production:latest 348490511272.dkr.ecr.ca-central-1.amazonaws.com/textify-production:latest

# Run the following command to push this image to your newly created AWS repository:
docker push 348490511272.dkr.ecr.ca-central-1.amazonaws.com/textify-production:latest
```
- Once the image is pushed to ECR, go to AWS ECS service
-- Stop the current task running in cluster `textify-production-cluster`
-- From task definitions, run a new task in `textify-production-td`

- The server will now be deployed and should be accessible on `https://api.textifynow.com/`

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).


## License

Nest is [MIT licensed](LICENSE).