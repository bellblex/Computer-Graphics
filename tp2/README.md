# CG 2025/2026

## Group T08G01

## TP 2 Notes

- In the first group we recreated the Tangram figure using the geometric objects developed in the previous assignment. We started by placing the MyDiamond object in the scene using a manually defined transformation matrix applied with multMatrix function, allowing us to control the rotation and translation of the piece directly through the matrix values. The remaining pieces were positioned using the WebCGF transformation functions translate, rotate and scale. For each object we used pushMatrix and popMatrix so that every piece started its transformations from the origin and did not affect the transformations of the other objects. By adjusting the transformations we were able to correctly assemble the Tangram and keep it almost centered at the origin.

![Screenshot 1](screenshots/cg-t08g01-tp2-1.png)

- In the second one we implemented a unit cube centered at the origin with coordinates ranging from (-0.5, -0.5, -0.5) to (0.5, 0.5, 0.5). First, we created the cube using a single triangle mesh by defining its eight vertices and the indices that form the faces of the cube. After that we applied geometric transformations so that the cube would appear behind the Tangram figure and act as a base. For the cube to be big enough we had to scale it, so we applied this transformation.
After that we had to  rotate it so it's on the XZ axis, and apply another translate so that the upper left vertex of the base is at the origin. 
For this exercise we had some difficulties understanding where the cube should be and how big the cube should also be. 

![Screenshot 1](screenshots/cg-t08g01-tp2-2.png)

- Finally, we created another version of the cube using reusable geometry by defining a MyQuad class representing a square and using it in the MyUnitCubeQuad class to construct the cube faces through rotations and translations.
We observe that the result is visually the same but the changes occur in the way we create our cube. 

![Screenshot 1](screenshots/cg-t08g01-tp2-3.png)