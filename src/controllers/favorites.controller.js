const Favorite = require("../models/Favorite");

exports.createFavorite = async (req, res) => {
    try{
        const userId = req.user.id;
        const {title , url, source, meta } = req.body;
        if(!title){
            return res.status(400).json({error: "title is required"});
        }
        const favorite = await Favorite.create({
            userId,
            title,
            url,
            source: source || "custom",
            meta: meta || {}

        });
        res.status(201).json({
            message: "favorite saved",
            favorite
        });
    } catch(error){
        console.error("Favorite create error:",error);
        res.status(500).json({error: " server error"});
    }
};

exports.getFavorites = async (req, res) => {
     try {
        const userId = req.user.id;

        const favorites = await Favorite.find({ userId }).sort({ createdAt: -1 });

        res.status(200).json({ favorites });

    } catch (error) {
        console.error("Get favorites error:", error);
        res.status(500).json({ error: "Server error" });
    }
};

exports.saveFromSearch = async (req,res) => {
    try{
        const userId = req.user.id;
        const {title, url, stars, language } = req.body;
        if(!title||!url){
            return res.status(400).json({error:"title and url are required"});
        }
        const favorite = await Favorite.create({
            userId,
            title,
            url,
            source: "github",
            meta:{stars, language}
        });
        res.status(201).json({
            message:"saved from search!!",
            favorite
        });
    }catch(error){
        console.error("saveFRoomsearch error:",error);
        res.status(500).json({error:"server error"});

    }
    
};

exports.deleteFavorite = async (req, res) => {
    try {
        const userId = req.user.id;
        const favId = req.params.id;

        const favorite = await Favorite.findById(favId);

        if (!favorite) {
            return res.status(404).json({ error: "Favorite not found" });
        }

        if (favorite.userId.toString() !== userId) {
            return res.status(403).json({ error: "Not allowed to delete this favorite" });
        }

        await Favorite.findByIdAndDelete(favId);

        res.status(200).json({ message: "Favorite deleted" });

    } catch (error) {
        console.error("Delete favorite error:", error);
        res.status(500).json({ error: "Server error" });
    }
};

