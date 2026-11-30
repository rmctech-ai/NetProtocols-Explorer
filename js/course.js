window.COURSE = {
 "short": "Network Protocols",
 "key": "netprotocols-explorer-v1",
 "prompt": "$",
 "termTitle": "terminal",
 "where": "shell",
 "lab": "net",
 "handsOn": "Network Lab challenge",
 "errRe": "timed out|refused|unreachable|Unreachable|NXDOMAIN|denied|Denied|error|Error|failed|FAILED|expired|not authorised|100% packet loss|CRITICAL|HIGH",
 "cats": [["all", "ALL"], ["core", "CORE"], ["secure", "SECURE TRANSPORT"], ["app", "APPLICATION"], ["ops", "TROUBLESHOOTING"]],
 "catTitle": { "core": "CORE PROTOCOLS (LAYERS 2–4 + DNS)", "secure": "SECURE TRANSPORT & ACCESS", "app": "APPLICATION PROTOCOLS", "ops": "PUTTING IT TOGETHER" },
 "kinds": {
  "cli": ["SHELL", "#16a34a"],
  "pkt": ["PACKETS", "#2563eb"],
  "conf": ["CONFIG", "#7c3aed"],
  "aws": ["AWS CLI", "#d97706"],
  "code": ["CODE", "#1d63ed"],
  "err": ["FAILURE", "#e11d48"]
 },
 "layers": ["LAYER 2", "LAYER 3", "LAYER 4", "NAMING & ADDRESSING", "ENCRYPTION & ACCESS", "APPLICATIONS"],
 "levels": [[0, "UNPLUGGED"], [150, "PACKET SNIFFER"], [400, "SUBNET SOLVER"], [800, "HANDSHAKE HERO"], [1300, "TUNNEL BUILDER"], [2000, "NETWORK ENGINEER"], [2900, "PROTOCOL MASTER"]]
};
COURSE.errRe = new RegExp(COURSE.errRe);
