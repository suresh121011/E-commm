import jwt from 'jsonwebtoken';
function userMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: 'Authorization header missing' });
  }
  // extract token
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Token missing' });
  }
// validate token with password from env
  try{
    const decoded = jwt.verify(token, process.env.JWT_USER_PASSWORD);
    req.userId = decoded.id;
    next();

  }catch(error){
    return res.status(401).json({message: 'Invalid token'});
  }
}
export default userMiddleware;