import type { Tool } from '../materials';
import { item } from './item';

export const jenkins: Tool = {
  slug: 'jenkins',
  name: 'Jenkins',
  logo: 'jenkins',
  desc: 'Self-hosted, plugin-driven automation server. Pipelines are defined as code in a Jenkinsfile and run on a controller with agent nodes.',
  overview:
    'Jenkins is an automation server you host yourself. It watches your repositories and, when code changes, runs a pipeline: build, test, scan, package and deploy. Pipelines are written as code in a Jenkinsfile that lives next to your app. Its huge plugin ecosystem connects it to almost any tool, which is why it is still common in enterprises.',
  howItWorks: [
    'A push or pull request triggers Jenkins through a webhook (or Jenkins polls the repository).',
    'The controller reads the Jenkinsfile from the branch and plans the stages.',
    'Each stage runs on an agent: a VM, a container or a Kubernetes Pod with the right tools.',
    'Steps run shell commands and plugins; credentials are injected only where needed.',
    'Results, test reports and artifacts are saved, and notifications go to chat or email.',
  ],
  concepts: ['Pipeline: declarative or scripted', 'Stages & steps', 'Agents/nodes: where builds run', 'Shared libraries: reusable pipeline code', 'Plugins: huge ecosystem'],
  install: [
    { platform: 'Docker', command: 'docker run -p 8080:8080 -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts' },
    { platform: 'Kubernetes (Helm)', command: 'helm repo add jenkins https://charts.jenkins.io && helm install jenkins jenkins/jenkins -n jenkins --create-namespace' },
    { platform: 'Linux (apt)', command: 'sudo apt update && sudo apt install jenkins' },
  ],
  commands: ['java -jar jenkins-cli.jar -s http://jenkins:8080/ build my-job', 'java -jar jenkins-cli.jar -s http://jenkins:8080/ list-jobs', 'curl -X POST http://jenkins:8080/job/my-job/build --user user:token'],
  bestPractices: [
    'Keep the Jenkinsfile in the app repository and use Multibranch Pipelines.',
    'Run no builds on the controller; use ephemeral agents, ideally Kubernetes Pods.',
    'Put shared steps in a Shared Library instead of copying them between Jenkinsfiles.',
    'Store secrets in the Credentials store (or Vault) and use withCredentials to scope them.',
    'Manage Jenkins configuration as code (JCasC) and keep plugins few and up to date.',
    'Back up JENKINS_HOME, or better, make the controller rebuildable from code.',
  ],
  services: [
    {
      label: 'Pipelines',
      items: [
        item('Jenkinsfile', 'The pipeline definition, stored in the repository.', 'Versioning the build process together with the code.', 'pipeline {\n  agent any\n  stages {\n    stage(\'Build\') { steps { sh \'make build\' } }\n    stage(\'Test\')  { steps { sh \'make test\' } }\n  }\n}'),
        item('Declarative vs scripted', 'Declarative is structured and readable; scripted is full Groovy for complex logic.', 'Use declarative by default; drop to script blocks only when needed.', 'script {\n  def tag = sh(script: "git describe --tags", returnStdout: true).trim()\n}'),
        item('Stages and steps', 'Stages are the phases shown in the UI; steps are the commands inside them.', 'Making the pipeline easy to read and debug.', 'stage(\'Package\') {\n  steps { sh \'docker build -t app:${GIT_COMMIT} .\' }\n}'),
        item('Parallel stages', 'Runs independent stages at the same time.', 'Running unit tests, lint and security scans together.', 'stage(\'Checks\') {\n  parallel {\n    stage(\'Unit\') { steps { sh \'make test\' } }\n    stage(\'Lint\') { steps { sh \'make lint\' } }\n  }\n}'),
        item('when conditions', 'Runs a stage only on certain branches, tags or conditions.', 'Deploying only from main.', 'stage(\'Deploy\') {\n  when { branch \'main\' }\n  steps { sh \'./deploy.sh\' }\n}'),
        item('post actions', 'Steps that run after the pipeline: always, success, failure.', 'Publishing test reports and sending alerts.', 'post {\n  always  { junit \'reports/*.xml\' }\n  failure { slackSend message: "Build failed: ${env.BUILD_URL}" }\n}'),
        item('Parameters', 'Inputs a person chooses when starting a build.', 'Choosing the environment or version to deploy.', 'parameters {\n  choice(name: \'ENV\', choices: [\'dev\', \'prod\'])\n}'),
        item('Input (approvals)', 'Pauses the pipeline until someone approves.', 'Manual gate before production.', 'input message: \'Deploy to prod?\', submitter: \'release-managers\''),
        item('Options', 'Pipeline-wide settings such as timeouts, retries and log retention.', 'Stopping hung builds and limiting disk use.', 'options {\n  timeout(time: 30, unit: \'MINUTES\')\n  buildDiscarder(logRotator(numToKeepStr: \'20\'))\n}'),
      ],
    },
    {
      label: 'Jobs & triggers',
      items: [
        item('Multibranch Pipeline', 'Creates a pipeline for every branch and pull request that has a Jenkinsfile.', 'Automatic CI for feature branches and PRs.', 'Jenkins UI > New Item > Multibranch Pipeline'),
        item('Organization folders', 'Scans a whole GitHub or Bitbucket organisation and adds repositories automatically.', 'CI for hundreds of repositories without manual setup.', 'Jenkins UI > New Item > Organization Folder'),
        item('Webhooks', 'The Git host notifies Jenkins on push or PR so builds start instantly.', 'Faster feedback than polling.', 'https://jenkins.example.com/github-webhook/'),
        item('Triggers', 'Schedule builds with cron syntax, or poll for changes.', 'Nightly builds and scheduled jobs.', 'triggers { cron(\'H 2 * * *\') }'),
        item('Upstream and downstream jobs', 'One job can start another and pass parameters.', 'Splitting build and deploy into separate jobs.', "build job: 'deploy', parameters: [string(name: 'TAG', value: env.TAG)]"),
      ],
    },
    {
      label: 'Agents & scale',
      items: [
        item('Controller', 'The Jenkins server that schedules builds, stores configuration and serves the UI.', 'Coordinating work; it should not run builds itself.', 'agent none  // top level: pick agents per stage'),
        item('Agents', 'Machines or containers that run the build steps.', 'Giving each build the right tools and isolating them.', 'agent { label \'linux && docker\' }'),
        item('Docker agents', 'Runs a stage inside a container image.', 'Clean, reproducible build environments.', 'agent { docker { image \'node:22\' } }'),
        item('Kubernetes agents', 'Starts a fresh Pod for each build and deletes it afterwards.', 'Elastic, ephemeral build capacity.', 'agent {\n  kubernetes {\n    yaml \'\'\'\nspec:\n  containers:\n    - name: maven\n      image: maven:3.9-eclipse-temurin-21\n      command: ["sleep", "infinity"]\n\'\'\'\n  }\n}'),
        item('Labels', 'Tags on agents that pipelines use to pick where to run.', 'Routing builds to Windows, GPU or ARM agents.', 'agent { label \'windows\' }'),
      ],
    },
    {
      label: 'Reuse, security & admin',
      items: [
        item('Shared Libraries', 'Reusable Groovy steps stored in their own repository.', 'One standard pipeline for many services.', '@Library(\'ci-lib@v2\') _\nstandardPipeline(app: \'shop\')'),
        item('Credentials', 'Encrypted secrets: passwords, tokens, SSH keys and files.', 'Using secrets without exposing them in logs.', "withCredentials([string(credentialsId: 'sonar-token', variable: 'TOKEN')]) {\n  sh 'sonar-scanner -Dsonar.token=$TOKEN'\n}"),
        item('Configuration as Code (JCasC)', 'Defines Jenkins settings, security and agents in YAML.', 'Rebuilding or cloning a Jenkins controller reliably.', 'jenkins:\n  systemMessage: "Managed by JCasC"\n  numExecutors: 0'),
        item('Plugins', 'Extensions for Git, Docker, Kubernetes, Slack, SonarQube and more.', 'Connecting Jenkins to your toolchain. Keep them updated.', 'jenkins-plugin-cli --plugins kubernetes git workflow-aggregator'),
        item('Role-based access', 'Matrix or role strategy plugins control who can view, build or configure.', 'Least-privilege access for teams.', 'Manage Jenkins > Security > Authorization'),
        item('Artifacts and test reports', 'Archive build outputs and publish JUnit and coverage reports.', 'Tracking quality over time.', "archiveArtifacts artifacts: 'dist/**', fingerprint: true\njunit 'reports/**/*.xml'"),
        item('Blue Ocean / Pipeline Graph View', 'Visual views of pipeline stages and logs.', 'Easier troubleshooting for developers.', 'Install the "Pipeline Graph View" plugin'),
      ],
    },
  ],
};
