export type Project = {
    name: string;
    tech: string;
    dates?: string;
    bullets: string[];
    link?: string;
    /** A picture or GIF in public/projects/, and a description of it for people who can't see it */
    image?: { src: string; alt: string };
}

export const projects: Project[] = [
    {
        name: "Halifax Transit Delay Network Analysis",
        tech: "Python, NetworkX, Azure",
        dates: "Sep – Dec 2026",
        bullets: [
            "Collected 31 days of live Halifax Transit data with an Azure VM and Blob Storage and modelled the system as a network graph.",
            "Used standard and temporal network analysis to identify Mumford Terminal as the worst delay source in Halifax Regional Municipality, starting 73 delays per day.",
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
        link: "https://github.com/SamsonMate/SamsonMateDotCom",
    },
];
