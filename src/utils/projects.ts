export type Project = {
    name: string;
    tech: string;
    dates?: string;
    bullets: string[];
    link?: string;
    /** Pictures or GIFs in public/projects/, each with a description for people who can't see it. Two sit side by side, or stacked on phones. */
    images?: { src: string; alt: string }[];
    /** Small print under the pictures, such as photo credits */
    imageNote?: { text: string; link?: string };
}

export const projects: Project[] = [
    {
        name: "Halifax Transit Delay Network Analysis",
        tech: "Python, NetworkX, Azure",
        dates: "Sep – Dec 2026",
        bullets: [
            "On a 2-person team, built a Python service on an Azure VM that collected live bus data every 15 to 45 seconds for a 31-day study. It checked each download, skipped duplicates, sent alerts if collection stopped and uploaded to Azure Blob Storage nightly.",
            "Built a parser that matches GPS positions to routes and timetables to work out when each bus passed each stop and how late it was.",
            "Modelled 3.5M+ stop-to-stop bus movements across 2,343 stops as a network that changes over time, and built an interactive heatmap of the delays.",
            "Led the analysis of where delays start and how far they spread, testing key patterns against randomized data: 5% of route segments account for 47% of added delay, twice the share expected by chance, and a typical 2+ minute delay lasts 8 stops.",
        ],
        images: [
            { src: "/projects/halifax-map.webp", alt: "Map of Halifax bus routes in the afternoon rush, coloured by how much time buses lose on each stretch" },
            { src: "/projects/halifax-rush-hours.webp", alt: "Bar chart of average bus delay by time of day, peaking at 3.8 minutes in the morning rush and 5.4 minutes in the afternoon rush" },
        ],
        link: "https://github.com/SamsonMate/HalifaxTransitTemporalNetwork",
    },
    {
        name: "Superpixel Image Classifier GCN",
        tech: "Python, PyTorch, PyTorch Geometric",
        dates: "Jan – Apr 2026",
        bullets: [
            "On a 3-person team, built and tested the graph neural network, which classifies images from superpixel graphs using the 60,000-image CIFAR-10 dataset.",
            "Represented each image as a graph of about 50 colour regions.",
        ],
        images: [
            { src: "/projects/superpixel-steps.webp", alt: "A photo of a rooster split into coloured patches, then turned into a graph with one dot per patch" },
            { src: "/projects/superpixel-predictions.webp", alt: "Eight test photos with the model's guesses: three right and five wrong" },
        ],
        link: "https://github.com/SamsonMate/Superpixel_Image_Classification_GCN_3834",
    },
    {
        name: "Woodland Conservation Website",
        tech: "React, Node.js, Express",
        dates: "Sep – Dec 2025",
        bullets: [
            "Led a 6-person development team for the St. Margarets Bay Islands Nature Reserve group; as Scrum master, ran sprints in JIRA and reviewed and merged pull requests.",
            "Turned an earlier team's gallery page into a working photo gallery and redesigned most of it: visitors upload photos, an administrator approves them by hand and approved photos go live on the site.",
            "Led a team that delivered accessible, mobile-first pages tested with Cypress.",
        ],
        images: [
            { src: "/projects/woodland-home.webp", alt: "The Woodland Conservation Site home page in dark mode, with a mossy forest photo" },
            { src: "/projects/woodland-phones.webp", alt: "The photo gallery and the photo upload page on two phones" },
        ],
        // Most of the photos are under Creative Commons licences that require this credit
        imageNote: { text: "Nature photos: Wikimedia Commons (credits)", link: "https://github.com/RedactedWoodlandProject/WoodlandConservationWebsite/blob/main/IMAGE_CREDITS.md" },
        // Link the repo only, never a running copy of the website
        link: "https://github.com/RedactedWoodlandProject/WoodlandConservationWebsite",
    },
    {
        name: "Fog World (2D Game)",
        tech: "Unity, C#",
        dates: "Sep – Dec 2026",
        bullets: [
            "On a 3-person team, built the core game systems: player movement, weapons, a grappling hook, AI for over a dozen enemy types, and the HUD.",
            "Built a real-time fog system that players clear by moving and shooting, and that grows back over time.",
        ],
        images: [
            { src: "/projects/fog-world-shotgun.webp", alt: "The hooded player in mid-air, firing a shotgun that clears a path through the fog" },
            { src: "/projects/fog-world-sniper.webp", alt: "A robot sniper aiming its red laser at the player through a tunnel in the fog" },
        ],
        link: "https://github.com/DenzHa24/Fog-World",
    },
    {
        name: "Error-correcting code simulations",
        tech: "Python, NumPy",
        bullets: [],
        link: "https://github.com/SamsonMate/ErrorCorrectionCodeTestScripts",
    },
    {
        name: "Personal website",
        tech: "React, Node.js, TypeScript",
        bullets: ["The site you're on now."],
        images: [
            { src: "/projects/website-light.webp", alt: "The Projects section of this site in light mode, with wireframe shapes drifting behind it" },
            { src: "/projects/website-sandbox.webp", alt: "The shape sandbox, with wireframe shapes being thrown towards a recycle bin" },
        ],
        link: "https://github.com/SamsonMate/SamsonMateDotCom",
    },
];
