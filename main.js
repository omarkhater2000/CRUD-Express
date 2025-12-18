const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const express = require('express');
const app = express();
const port = 3000;

function readUser() {
  const data = fs.readFileSync(path.resolve('./user.json'), {
    encoding: 'utf-8',
  });

  return JSON.parse(data);
}

function writeUser(user) {
  fs.writeFileSync(path.resolve('./user.json'), JSON.stringify(user, null, 2), {
    encoding: 'utf-8',
  });
}

app.use(express.json());

app.post('/signUp', (req, res, next) => {
  const userData = readUser();
  const { email, password, userName } = req.body;

  const checkExistEmail = userData.find((personal) => {
    return personal.email === email;
  });

  if (checkExistEmail) {
    return res.status(409).json({ message: 'email is Exist' });
  }

  let newUser = { id: randomUUID(), ...req.body };

  userData.push(newUser);
  writeUser(userData);
  res.status(201).json({ message: 'signup successufly', user: newUser });
});

app.patch('/user/:userId', (req, res, next) => {
  const allUser = readUser();
  const { userId } = req.params;
  const chekUpdateUser = allUser.find((user) => {
    return user.id == userId;
  });

  if (!chekUpdateUser) {
    return res.status(404).json({ message: 'user Not Found' });
  }

  const { email, userName, password, age } = req.body;

  // const email = req.body?.email;
  // const name = req.body?.name;
  // const password = req.body?.password;
  // const age = req.body?.age;

  if (email) chekUpdateUser.email = email;
  if (password) chekUpdateUser.password = password;
  if (name) chekUpdateUser.name = name;
  if (age) chekUpdateUser.age = age;

  writeUser(allUser);

  return res
    .status(200)
    .json({ message: 'user Update successufly', chekUpdateUser });
});

app.delete('/user/:userId', (req, res, next) => {
  const allUser = readUser();
  const { userId } = req.params;
  const userToDelete = allUser.find((user) => {
    return user.id == userId;
  });

  if (!userToDelete) {
    return res.status(404).json({ message: 'user is not Found' });
  }

  const filterUser = allUser.filter((user) => {
    return user.id != userId;
  });

  writeUser(filterUser);

  return res
    .status(200)
    .json({ message: 'user deleted successufly ', user: userToDelete });
});

app.get('/users', (req, res, next) => {
  const getUsers = readUser();
  return res.status(200).json(getUsers);
});

app.get('/user', (req, res, next) => {
  const users = readUser();
  const { key } = req.query;
  const resulte = users.filter((user) => {
    return user.name.includes(key);
  });

  return res.status(200).json({ message: 'Done search', resulte });
});

app.get('/user/minAge', (req, res, next) => {
  const users = readUser();
  const { minAge } = req.query;

  if (!minAge) {
    res.status(404).json({ message: 'Please provide minAge in query' });
  }

  const filterAge = users.filter((user) => {
    return user.age >= Number(minAge);
  });
  return res
    .status(200)
    .json({ message: `Users with age >=${minAge}`, user: filterAge });
});

app.get('/user/:id', (req, res, next) => {
  const readUserId = readUser();
  console.log(readUserId);
  const { id } = req.params;

  const chekUserId = readUserId.find((uID) => {
    return uID.id == id;
  });

  if (chekUserId) {
    return res.json({ message: 'Done', user: chekUserId });
  }

  res.status(404).json({ message: 'user is Not found' });
});

app.listen(port, () => {
  console.log(`server is running on port:::${port}👌`);
});
