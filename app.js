const express = require('express')
const cors = require('cors')
require('dotenv').config()


const authRoutes = require('./routes/authRoutes')
const restaurantRoutes = require('./routes/restaurantRoutes')
const menuRoutes = require('./routes/menuRoutes')
const orderRoutes = require('./routes/orderRoutes')
const deliveryRoutes = require('./routes/deliveryRoutes')

const path = require('path');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/delivery', deliveryRoutes);

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
	const clientBuildPath = path.join(__dirname, '../client/build');
	app.use(express.static(clientBuildPath));
	app.get(/(.*)/, (req, res) => {
		res.sendFile(path.join(clientBuildPath, 'index.html'));
	});
}

module.exports = app;