pipeline {
    agent any

    environment {
        AWS_REGION        = 'ap-southeast-2'
        AWS_ACCOUNT_ID    = '033177021283'
        ECR_REPO          = 'stride-copilot-ui'
        ECS_CLUSTER       = 'stride-copilot-ui-Cluster'
        ECS_SERVICE       = 'stride-copilot-ui-service-kwb9am3k'
        VITE_API_BASE_URL = ''
        IMAGE_URI         = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPO}:latest"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                sh "docker build --build-arg VITE_API_BASE_URL=${VITE_API_BASE_URL} -t ${ECR_REPO}:latest ."
                sh "docker tag ${ECR_REPO}:latest ${IMAGE_URI}"
            }
        }

        stage('Push Image to ECR') {
            steps {
                sh """
                    aws ecr get-login-password --region ${AWS_REGION} | \
                    docker login --username AWS --password-stdin ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com
                    docker push ${IMAGE_URI}
                """
            }
        }

        stage('Deploy to ECS') {
            steps {
                sh """
                    aws ecs update-service \
                        --cluster ${ECS_CLUSTER} \
                        --service ${ECS_SERVICE} \
                        --force-new-deployment \
                        --region ${AWS_REGION}
                """
            }
        }
    }
}
