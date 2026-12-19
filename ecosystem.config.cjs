module.exports = {
  apps: [
    {
      name: "kamay",
      script: "npm",
      args: "start -- -p 3003",
      cwd: "/var/www/kamay",
      max_memory_restart: "300M",
      env: {
        NODE_ENV: "production",
        PORT: "3003",
      },
    },
  ],
};
