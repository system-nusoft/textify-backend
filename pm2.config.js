module.exports = {
    apps : [{
        name   : "textify",
        script : "./dist/main.js",
        max_restarts: 5,
        min_uptime: "1m"
    }]
}