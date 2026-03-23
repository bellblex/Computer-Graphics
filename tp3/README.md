# CG 2025/2026

## Group T08G01

## TP 3 Notes

### EXPERIENCES 
#### *Environment*
1) When in the dropdown we select the pyramid we observe that we can't see any edge and it just looks like a cone unless at the base where we can see the edges definitions 

#### *Diffuse* 
3) When we activate the 'Red Diffuse' we can no longer see the plane nor any of the other objects. But once we enable the light 0 (we know it's activated because the axis are colored) we can now see a part of the pyramid and the cube however the plane remains invisible with this kind of light. 
4) When changing the Z position of the light to the front of the plane now all of the three objects appear and are iluminated in the front. We can see that the ilumination of the pyramid also changes, that is, it's not the same part of the pyramid that is iluminated. 
5) Even if we fix the light in a position where we can see it but we then rotate the camera we observe that the color gradient doesn't change, that is we rotate the camera to the back of the scene we can't see anything. 

#### *Spectacular* 
6) When we apply the 'Red Spectacular' and the light 1 we can conclude that the diffusion and the light that we see vary with our position 
8) Once we created a custom material with the colors we want and that the reflexion is in the middle we can now vary the shininess. 
In this case the more we increase the shininess the less of the plane we see, that is when the shininess is equal to 0 we can clearly see the whole plane without any reflection. But if we increase the shininess then we only see a small part of the plane and it isn't as clear as the one we saw before. 
9) When we have a low shininess and we reduce the complexity of the object we have a really small difference, the middle of the plane gets a little darker but this change is really flagrant when the shininess has an higher value. We tried that to observe the difference and noticed that if we increase the latest and then we decrease the object complexity the middle gets blurry and confuse, if we aproximate the object complexity to 1 then the bluriness starts to go away. 

#### *Combination of lighting components* 
12) When we start moving the position of Z we observe that the plane starts changing color from blue to red. The red color starts appearing when the light starts coming to the front of the scene, once it's totally in front the blue dissapears and we only have a redish plane.  

#### *Attenuation* 
14) When we set the light to this position we have a light in the middle of the plane, when we approximate the source of light a small part of the plane is illuminated, otherwise when we move away the source, a bigger part of the plane is illuminated, the more we move away the bigger the part of the plane is.

### EXERCICES 
#### *Part 1*
2) Once we implemented all the other objects and we try some experiments we can see that the lightning is not what we expected, this is due to the normals not being implemented the right way, So we have to change that. 
3) For the lightning to be like we want we have to implement the normals. First of all we have to enable the normals to be shown so we implemented `enableNormalViz`. When then appear we can clearly see that they are in the wrong direction so we have to change that. Those normals are changed directly on the file of each object using `this.normals`. Once this is done we can see that the light is acting as we were expecting it to do. 
4) We defined a new material, that we called Wood with a low specular. Once we create it and add it to the list of materials this is the result we have : 

![Screenshot 1](screenshots/cg-t08g01-tp3-1.png)

5) In the MyTangram class we had to change the `setdiffuse` that we had made before to the definition of each color as a material. After defining the new materials we had to call them every time we displayed a new object. 

6) To but a new material on the diamond we just had to change the `this.materialGreen.apply()` with the custom material. Once this is done we can custom the diamond with the color that we want. 

![Screenshot 1](screenshots/cg-t08g01-tp3-2.png)

#### *Part 2* 
![Screenshot 1](screenshots/cg-t08g01-tp3-3.png)

#### *Part 3* 
![Screenshot 1](screenshots/cg-t08g01-tp3-4.png)