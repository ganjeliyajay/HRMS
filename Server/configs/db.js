import mongoose from "mongoose";

export const DB = async()=>{
    try {
        await mongoose.connect(process.env.DB)
        console.log("Db Connected ")
    } catch (error) {
        console.log(error)
    }
}