pipeline {
    agent any
    triggers { pollSCM('H/2 * * * *') }   // check GitHub for new commits every ~2 min
    environment {
        IMAGE     = 'frontend-app'
        CONTAINER = 'frontend'
        PORT      = '3000'
    }
    stages {
        stage('Build') {
            steps { sh 'docker build -t $IMAGE:$BUILD_NUMBER -t $IMAGE:latest .' }
        }
        stage('Deploy') {
            steps {
                sh '''
                  docker rm -f $CONTAINER || true
                  docker run -d --name $CONTAINER -p $PORT:80 $IMAGE:latest
                '''
            }
        }
        stage('Smoke test') {
            steps {
                sh '''
                  sleep 3
                  curl -fsS http://172.17.0.1:$PORT/ | grep -q 'id="app"'
                '''
            }
        }
    }
}