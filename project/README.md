# CG FINAL PROJECT 2025/2026

## Group T08G01
| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| Eduarda Magno    | 202305236 | up202305236@up.pt  |
| Emilie Kernivinen| 202306154 | up202306154@up.pt  |
| Tomás Linhares   | 202207236 | up202207236@up.pt  |

## SCENE DESCRIPTION  
For our final project we had to create a complete 3D interactive scene with the following theme: ***spring prairie landscape***.  
In our scene we have the following elements: a barn, a wagon pushed by two horses, hales that we have to pick up, an area for us to drop the hales delimited by fences, floral elements (flowers, rocks, grass) and a path for the wagon to use.  

## RUNNING THE PROJECT   
In order to see our project and play our game you just have to do the following:   
1) download the project file   
2) open the project folder in a code editor and go live 
3) choose the folder and you can see our game appear 

## KEYBOARD REFERENCES  
| Key               | Action     |
| ----------------  | --------- | 
| Key A             | allows the wagon to turn to the left                      | 
| Key C             | allows to change the actual camera to the chase camera    | 
| Key D             | allows the wagon to turn to the right                     | 
| Key F             | allows to change the actual camera to the driver camera   |
| Key L             | allows the driver to drop the hale when in the drop zone  |
| Key O             | allows to change the actual camera to the orbit camera    |
| Key P             | allows the driver to pick up the hale when in the drop zone| 
| Key R             | allows the wagon to go back to it's inicial position when in the drop zone|
| Key S             | allows the wagon to slow down the wagon                   |
| Key W             | allows the wagon to move foward                           | 
| Arrow Up          | allows to move the current camera up                      | 
| Arrow Down        | allows to move the current camera down                    |
| Arrow Left        | allows to move the current camera to the left             |
| Arrow Roght       | allows to move the current camera to the right            |  

## IMPLEMENTED FEATURES  
To have the best project possible we had to implement some important features:  
* `hales` : the hales aren't always visible, they can only be seen if we are close enough, nontheless there is always a vertical arrow pointing to the position where they are. Once the hales are in the drop zone we can't pick them up anymore.  
* `picking up hales` : when we are driving our wagon and get close enough of the hales we can pick them up so we can bring them to the fence. In our wagon we can only have two hales at the time. 
* `dropping the hales`: once we are in the drop zone we can drop the hales one at the time, this will increase our hale counter. Once we drop all the hales inside the fences we win the game. Once a hale is dropped in the zone we can click on the R key so we can go back to the initial position to go get more hales.
* `driving the wagon` : every action that allows the wagon movements is implemented 
* `health points` : our wagon starts with 100 health points and at every 3 seconds we loose 1 HP. If the wagon collides with a rock we loose right away 20 HP but we can gain 25 HP when we drop a hale in the dedicated zone. If the wagon loose all it's HP then it's game over and we have to start the game again. 
* `screens` : to have a game that was more aesthetic and user friendly we decided to implement three type of screens : the starting one, the game over one and the winning one. They show up depending on your result during the game. 
* `music` : we wanted to add some audio effects to have a more realistic game. The effect happen when we pick up or drop a hale, but also when we collide with rocks.  

## SCREENSHOTS  
#### THE OVERALL SCENE 
![Screenshot 1](screenshots/overall_scene.png)

#### FLOWER ROCKS AND FLOOR DETAIL  
![Screenshot 1](screenshots/flora.png)

#### THE WAGON 
![Screenshot 1](screenshots/wagon.png)

#### SHADER ANIMATIONS  
![Screenshot 1](screenshots/shaders.gif)  

## AI USE  
During the realization of our project we use AI tools in order to helps understand our mistakes and guide us. Nonetheless we alway verified the information it gave us with precaution and responsability.    
We used the following AI : chatGPT, claudeIA