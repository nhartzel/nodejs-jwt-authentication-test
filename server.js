const express = require('express');
const app = express();

const jwt = require('jsonwebtoken');
const { expressjwt: exjwt } = require('express-jwt'); 
const bodyParser = require('body-parser');
const path = require('path');

app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.setHeader('Access-Control-Allow-Headers', 'Content-type,Authorization');
    next();
});
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const PORT = 3000;

const secretKey = 'very secure secret key'
const jwtMW = exjwt({
    secret: secretKey,
    algorithms: ['HS256']
})

let users = [
    {
        id: 2,
        username: 'nate',
        password:'123'
    },
    {
        id: 2,
        username: 'nathan',
        password:'456'
    }
];

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    // modified code from video to not run the 'else' during everg loop iteration
    const foundUser = users.find(user => {
        return user.username === username && user.password === password;
    });

    if (foundUser) {
        let token = jwt.sign(
            { id: foundUser.id, username: foundUser.username }, 
            secretKey, 
            { expiresIn: '3m' }
        );
        
        res.json({
            success: true,
            err: null,
            token
        });
    } else {
        res.status(401).json({
            success: false,
            token: null,
            err: 'Username or password is incorrect'
        });
    }
});

app.get('/api/dashboard', jwtMW, (req, res) => {
    console.log(req);
    res.json({
        success: true,
        myContent: 'secret content that only logged in people can see!!!!'
    })
});

app.get('/api/settings', jwtMW, (req, res) => {
    console.log(req);
    res.json({
        success: true,
        myContent: 'Welcome to the settings route'
    })
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.use(function (err, req, res, next) {
    if (err.name === 'UnautorizedError') {
        res.status(401).json({
            success: false,
            err
        });
    }
    else {
        next(err);
    }
});

app.listen(PORT, () => {
    console.log(`Serving on port ${PORT}`);
});

