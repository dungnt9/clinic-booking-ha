# Ansible, linters and Molecule in one image, so tests run the same way everywhere
FROM docker:cli AS cli

FROM python:3.12-slim
COPY --from=cli /usr/local/bin/docker /usr/local/bin/docker
RUN apt-get update -qq \
    && apt-get install -y -qq --no-install-recommends curl git openssh-client openssl \
    && rm -rf /var/lib/apt/lists/*
COPY requirements.txt requirements.yml /tmp/
RUN pip install -q --no-cache-dir --root-user-action=ignore -r /tmp/requirements.txt
RUN ansible-galaxy collection install --timeout 300 -r /tmp/requirements.yml
