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
            "Collected 31 days of live Halifax Transit data with an Azure VM and Blob Storage, then modelled 3.5M+ stop-to-stop bus movements across 2,343 stops as a temporal network.",
            "On a 2-person team, measured where delays start, how long they last and how concentrated they are, testing key patterns against randomized data.",
            "Found that 5% of route segments account for 47% of added delay, twice the share expected by chance, and that a typical 2+ minute delay lasts 8 stops.",
            "Identified Mumford Terminal Bay 2 as the network's most critical stop: more of the fastest paths run through it than any other, and the most 2+ minute delays start there (73 per day).",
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
            "Built a graph neural network that classifies images from superpixel graphs, using the 60,000-image CIFAR-10 dataset.",
            "Represented each image as a graph of about 50 colour regions.",
        ],
        images: [
            { src: "/projects/superpixel-steps.webp", alt: "A photo of a rooster split into coloured patches, then turned into a graph with one dot per patch" },
            { src: "/projects/superpixel-predictions.webp", alt: "Eight test photos with the model's guesses: three right and five wrong" },
        ],
        imageNote: { text: "The model gets about 55% of test images right." },
        link: "https://github.com/SamsonMate/Superpixel_Image_Classification_GCN_3834",
    },
    {
        name: "Woodland Conservation Website",
        tech: "React, Node.js, Express",
        dates: "Sep – Dec 2025",
        bullets: [
            "Led a 6-person development team for the St. Margarets Bay Islands Nature Reserve group; as Scrum master, ran sprints in JIRA and reviewed and merged pull requests.",
            "Built an image gallery where visitors upload photos, staff approve them and approved photos go live on the site.",
            "Designed accessible, mobile-first pages, tested with Cypress and GitHub Actions CI.",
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
            "Programmed most of the gameplay on a 3-person team: player movement, weapons, a grappling hook, AI for over a dozen enemy types, and the HUD.",
            "Built a real-time fog system that redraws only the map chunks that changed, every 10 frames, to improve performance.",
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
        tech: "React, TypeScript",
        bullets: ["The site you're on now."],
        images: [
            { src: "/projects/website-light.webp", alt: "The Projects section of this site in light mode, with wireframe shapes drifting behind it" },
            { src: "/projects/website-sandbox.webp", alt: "The shape sandbox, with wireframe shapes being thrown towards a recycle bin" },
        ],
        link: "https://github.com/SamsonMate/SamsonMateDotCom",
    },
];
