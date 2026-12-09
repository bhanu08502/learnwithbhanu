import type { Tool } from '../materials';
import { item } from './item';

export const ansible: Tool = {
  slug: 'ansible',
  name: 'Ansible',
  logo: 'ansible',
  desc: 'Agentless configuration management over SSH: push YAML "playbooks" to servers to bring them to a desired, idempotent state.',
  overview:
    'Ansible configures servers for you. You write a playbook in YAML that says what each machine should look like (packages installed, files in place, services running), and Ansible connects over SSH or WinRM and makes it so. Nothing has to be installed on the servers, and running the same playbook twice is safe: it only changes what is not already correct.',
  howItWorks: [
    'An inventory lists the machines to manage and puts them into groups, such as web and db.',
    'A playbook maps groups of hosts to a list of tasks.',
    'For each task, Ansible copies a small module to the host over SSH, runs it, and removes it.',
    'Each module checks the current state first and only changes what is different, reporting "ok" or "changed".',
    'Handlers run at the end when something changed, for example restarting nginx after its config changed.',
  ],
  concepts: ['Inventory: hosts to manage', 'Playbooks: YAML task lists', 'Roles: reusable playbook bundles', 'Modules: units of work (copy, apt, service…)', 'Idempotency: safe to re-run'],
  install: [
    { platform: 'macOS (Homebrew)', command: 'brew install ansible' },
    { platform: 'Linux (apt)', command: 'sudo apt update && sudo apt install ansible' },
    { platform: 'pip (any OS)', command: 'python3 -m pip install --user ansible' },
  ],
  commands: ['ansible all -m ping -i inventory', 'ansible-playbook site.yml -i inventory', 'ansible-playbook site.yml --check --diff', 'ansible-vault encrypt secrets.yml'],
  bestPractices: [
    'Use modules (apt, copy, template, service) instead of shell commands, so tasks stay idempotent.',
    'Group tasks into roles with a clear purpose, and keep roles in version control.',
    'Run with --check --diff before touching production.',
    'Encrypt secrets with Ansible Vault or pull them from a secret manager.',
    'Use dynamic inventory for cloud hosts instead of hand-maintained lists.',
    'Test roles with Molecule and lint them with ansible-lint in CI.',
  ],
  services: [
    {
      label: 'Inventory & targeting',
      items: [
        item('Inventory', 'The list of hosts Ansible manages, organised into groups.', 'Telling Ansible which machines exist and how to reach them.', '[web]\nweb[1:3].example.com\n\n[db]\ndb1.example.com ansible_user=ubuntu'),
        item('Dynamic inventory', 'Builds the host list from a cloud API at run time.', 'Auto-scaling fleets on AWS, Azure or Google Cloud.', 'plugin: amazon.aws.aws_ec2\nregions: [us-east-1]\nkeyed_groups:\n  - key: tags.Role'),
        item('Groups and patterns', 'Selects which hosts a play or command runs against.', 'Running only on web servers, or on everything except db.', 'ansible-playbook site.yml --limit "web:!web3"'),
        item('host_vars and group_vars', 'Folders that hold variables for one host or a whole group.', 'Per-environment settings such as ports, versions and users.', 'group_vars/web.yml\nhost_vars/db1.example.com.yml'),
        item('Ad-hoc commands', 'One-off commands across many hosts without writing a playbook.', 'Quick checks, such as uptime or disk space.', 'ansible web -m shell -a "df -h /"'),
      ],
    },
    {
      label: 'Playbooks',
      items: [
        item('Playbook', 'A YAML file of plays; each play runs tasks on a group of hosts.', 'Describing how a set of servers should be configured.', '- hosts: web\n  become: true\n  roles:\n    - nginx'),
        item('Task', 'A single step that calls one module.', 'Installing a package, copying a file or starting a service.', '- name: Install nginx\n  ansible.builtin.apt:\n    name: nginx\n    state: present'),
        item('Handler', 'A task that runs only when another task notifies it, once at the end of the play.', 'Restarting a service only when its config changed.', 'handlers:\n  - name: restart nginx\n    ansible.builtin.service:\n      name: nginx\n      state: restarted'),
        item('Variables', 'Values you can set in many places, with a fixed precedence order.', 'Versions, ports, paths and feature flags.', 'ansible-playbook site.yml -e "app_version=2.4.1"'),
        item('Facts', 'Information Ansible gathers about each host: OS, IPs, memory, disks.', 'Choosing package names or settings per OS.', 'ansible web1 -m setup -a "filter=ansible_distribution*"'),
        item('Conditionals (when)', 'Runs a task only when a condition is true.', 'OS-specific tasks or optional features.', 'when: ansible_os_family == "Debian"'),
        item('Loops', 'Repeats a task for each item in a list.', 'Creating many users or installing many packages.', '- ansible.builtin.user:\n    name: "{{ item }}"\n  loop: [alice, bob]'),
        item('Blocks', 'Groups tasks and adds error handling with rescue and always.', 'Rolling back when a deployment step fails.', '- block:\n    - include_tasks: deploy.yml\n  rescue:\n    - include_tasks: rollback.yml'),
        item('Tags', 'Labels on tasks so you can run or skip a subset.', 'Re-running only the config part of a long playbook.', 'ansible-playbook site.yml --tags config'),
        item('Check and diff mode', 'Dry run that reports what would change and shows file diffs.', 'Reviewing changes before applying them.', 'ansible-playbook site.yml --check --diff'),
        item('Rolling updates', 'Updates hosts in batches with serial, stopping if too many fail.', 'Zero-downtime deploys across a web tier.', '- hosts: web\n  serial: "25%"\n  max_fail_percentage: 10'),
      ],
    },
    {
      label: 'Modules & templates',
      items: [
        item('Module', 'A unit of work: apt, yum, copy, template, service, user, git and thousands more.', 'Doing a job idempotently instead of with shell scripts.', 'ansible-doc ansible.builtin.copy'),
        item('Template (Jinja2)', 'Renders a config file from a template and variables.', 'nginx, systemd or app config that differs per host.', '- ansible.builtin.template:\n    src: nginx.conf.j2\n    dest: /etc/nginx/nginx.conf\n  notify: restart nginx'),
        item('Privilege escalation', 'become runs tasks as root (or another user) using sudo.', 'Tasks that need admin rights.', '- hosts: all\n  become: true'),
        item('command and shell', 'Run raw commands when no module fits. Not idempotent by default.', 'Last resort; add creates or changed_when to keep it safe.', '- ansible.builtin.command: /opt/app/migrate\n  args:\n    creates: /opt/app/.migrated'),
      ],
    },
    {
      label: 'Reuse & distribution',
      items: [
        item('Role', 'A standard folder layout for tasks, handlers, templates, files and defaults.', 'Sharing a complete setup, such as "postgres" or "nginx".', 'ansible-galaxy role init roles/nginx'),
        item('Collection', 'A package of modules, roles and plugins under a namespace.', 'Getting cloud and vendor modules, such as amazon.aws.', 'ansible-galaxy collection install amazon.aws community.general'),
        item('requirements.yml', 'Lists the roles and collections a project depends on.', 'Reproducible installs in CI.', 'collections:\n  - name: kubernetes.core\n    version: ">=3.0.0"'),
        item('Ansible Galaxy', 'Public hub for community roles and collections.', 'Finding an existing role before writing one.', 'ansible-galaxy search nginx'),
      ],
    },
    {
      label: 'Security, testing & scale',
      items: [
        item('Ansible Vault', 'Encrypts variables or whole files with a password.', 'Keeping secrets in Git safely.', 'ansible-vault encrypt group_vars/prod/secrets.yml\nansible-playbook site.yml --ask-vault-pass'),
        item('ansible.cfg', 'Project settings: inventory path, SSH options, forks, callbacks.', 'Making every run behave the same way.', '[defaults]\ninventory = inventory\nforks = 20\n\n[ssh_connection]\npipelining = true'),
        item('ansible-lint', 'Checks playbooks and roles for bad practices and deprecated syntax.', 'Catching problems in pull requests.', 'ansible-lint site.yml'),
        item('Molecule', 'Spins up containers or VMs to test a role end to end.', 'Testing roles before they reach real servers.', 'molecule test'),
        item('AWX / Automation Platform', 'A web UI and API for Ansible with RBAC, schedules, credentials and job history.', 'Running playbooks as a shared, audited team service.', 'awx job_templates launch "Deploy App" --monitor'),
        item('Execution environments', 'Container images that bundle Ansible, collections and Python deps.', 'Identical runtimes on laptops, CI and AWX.', 'ansible-builder build -t my-ee:1.0\nansible-navigator run site.yml --eei my-ee:1.0'),
      ],
    },
  ],
};
