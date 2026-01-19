require("dotenv").config();
const app = require("./src/app")
const pool = require("./src/config/db")

const PORT = process.env.PORT || 5000;

async function start() {
    try {
        await pool.query("Select 1")
        console.log("MySQL Connected")

        app.listen(PORT , () => {
            console.log(`Server is running on port http://localhost:${PORT}`)
        })
        
    } catch (err) {

        console.error("DB Connection Failed:",err)
        process.exit(1)

    }

    
}

start();


