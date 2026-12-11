/* Tab cloak settings that must apply before the page paints. */
(function(){
    var cloakPresets = {
        "x3e unblocked games":  { title: "x3e unblocked games",          icon: "https://cdn.jsdelivr.net/gh/gamebackup/gamebackup.github.io@main/images/Cat-looks-inside-meme.png" },
        "Google":               { title: "Google",                       icon: "https://cdn.jsdelivr.net/gh/gamebackup/gamebackup.github.io@main/images/googleiconv2.png" },
        "YouTube":              { title: "YouTube",                      icon: "https://www.youtube.com/s/desktop/2f549df7/img/favicon_32x32.png" },
        "Canvas":               { title: "Dashboard",                    icon: "https://du11hjcvx0uqb.cloudfront.net/br/dist/images/favicon-e10d657a73.ico" },
        "Khan":                 { title: "Khan Academy",                 icon: "https://cdn.kastatic.org/images/favicon.ico" },
        "Docs":                 { title: "Google Docs",                  icon: "https://ssl.gstatic.com/docs/documents/images/kix-favicon7.ico" },
        "Desmos":               { title: "Desmos | Graphing Calculator", icon: "https://www.desmos.com/favicon.ico" },
        "Drive":                { title: "My Drive - Google Drive",      icon: "https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_32dp.png" },
        "Google Classroom":     { title: "Home - Classroom",             icon: "https://edu.google.com/images/svg/gsuite-icons/classroom.svg" },
        "XtraMath":             { title: "XtraMath",                     icon: "https://cdn.prod.website-files.com/62db0786ca1a5127000f16e6/68f393b6311816a40a8da3c6_XM-FAVICON.png" }
    };
    var savedKey = localStorage.getItem("userCloak") || "x3e unblocked games";
    if (cloakPresets[savedKey]) {
        document.title = cloakPresets[savedKey].title;
		var link = document.querySelector("link[rel~='icon']");
        if (link) {
            link.href = cloakPresets[savedKey].icon;
        }
    }
    if (localStorage.getItem("x3e-theme") === "halloween") {
        document.documentElement.classList.add("halloween");
    }
})();
