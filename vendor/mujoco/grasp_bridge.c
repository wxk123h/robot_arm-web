/* Headless MuJoCo 3.10.0 bridge for the classroom's packaged MJCF only.
 * Input: palm xyz, XYZW, requested gripper width in metres, force cap in N.
 * Output: free cube xyz, XYZW, jaw opening, left/right normal forces, table
 * contact, bottom clearance, speed and actual simulated time, all in SI.
 * A separate model/data pair is created per exercise; callers serialize steps.
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <mujoco/mujoco.h>

typedef struct {
  mjModel *m;
  mjData *d;
  int cube, palm, table_geom, cube_geom, pad_geom[2], qadr[2], dof[2], mocap;
} Grasp;

const char *classroom_mj_version(void) { return mj_versionString(); }

void classroom_mj_close(Grasp *g) {
  if (g) {
    if (g->d) mj_deleteData(g->d);
    if (g->m) mj_deleteModel(g->m);
    free(g);
  }
}

Grasp *classroom_mj_open(const char *xml, double opening, char *error, int capacity) {
  if (mj_version() != mjVERSION_HEADER) {
    snprintf(error, capacity, "MuJoCo binary/header version mismatch");
    return NULL;
  }
  mjVFS vfs;
  mj_defaultVFS(&vfs);
  int rc = mj_addBufferVFS(&vfs, "grasp.xml", xml, (int)strlen(xml));
  mjModel *m = rc == 0 ? mj_loadXML("grasp.xml", &vfs, error, capacity) : NULL;
  mj_deleteVFS(&vfs);
  if (!m) return NULL;
  Grasp *g = calloc(1, sizeof(*g));
  if (!g) { mj_deleteModel(m); return NULL; }
  g->m = m;
  g->d = mj_makeData(m);
  if (!g->d) { classroom_mj_close(g); return NULL; }
  int anchor=mj_name2id(m, mjOBJ_BODY, "reference");
  g->cube=mj_name2id(m, mjOBJ_BODY, "block");
  g->palm=mj_name2id(m, mjOBJ_BODY, "palm");
  g->table_geom=mj_name2id(m, mjOBJ_GEOM, "desk");
  g->cube_geom=mj_name2id(m, mjOBJ_GEOM, "cube");
  g->pad_geom[0]=mj_name2id(m, mjOBJ_GEOM, "leftpad");
  g->pad_geom[1]=mj_name2id(m, mjOBJ_GEOM, "rightpad");
  int joint[2] = {mj_name2id(m, mjOBJ_JOINT, "left_slide"), mj_name2id(m, mjOBJ_JOINT, "right_slide")};
  if (anchor<0 || g->cube<0 || g->palm<0 || g->table_geom<0 || g->cube_geom<0 ||
      g->pad_geom[0]<0 || g->pad_geom[1]<0 || joint[0]<0 || joint[1]<0 || m->nu!=2 ||
      (g->mocap=m->body_mocapid[anchor])<0) {
    snprintf(error,capacity,"Invalid classroom model");
    classroom_mj_close(g);
    return NULL;
  }
  for (int j=0;j<2;++j) {
    g->qadr[j]=m->jnt_qposadr[joint[j]];
    g->dof[j]=m->jnt_dofadr[joint[j]];
    g->d->qpos[g->qadr[j]]=opening*.5;
  }
  mj_forward(m,g->d);
  return g;
}

int classroom_mj_advance(Grasp *g, int count, const double *input, double *result) {
  mjModel *m=g->m; mjData *d=g->d;
  for (int i=0; i<count; ++i, input+=9, result+=14) {
    mju_copy3(d->mocap_pos+3*g->mocap, input);
    mjtNum *rot=d->mocap_quat+4*g->mocap;
    rot[0]=input[6];rot[1]=input[3];rot[2]=input[4];rot[3]=input[5];
    for (int j=0;j<2;++j) {
      double opening=d->qpos[g->qadr[j]], goal=.5*input[7];
      double cap=goal>opening ? 3.5 : input[8];
      double force=160*(goal-opening)-1.8*d->qvel[g->dof[j]];
      d->ctrl[j]=mju_clip(force,-cap,cap);
    }
    mj_step(m,d);
    if (d->warning[mjWARN_BADQPOS].number || d->warning[mjWARN_BADQVEL].number ||
        d->warning[mjWARN_BADQACC].number || d->warning[mjWARN_BADCTRL].number) return 0;
    const mjtNum *pos=d->xpos+3*g->cube, *quat=d->xquat+4*g->cube, *mat=d->xmat+9*g->cube;
    const mjtNum *palm=d->xmat+9*g->palm;
    double normal[2]={0,0}, table=0;
    for (int k=0;k<d->ncon;k++) {
      const mjContact *c=d->contact+k;
      if (c->efc_address<0 || c->dist>.0005) continue;
      int a=c->geom[0], b=c->geom[1];
      if (a!=g->cube_geom && b!=g->cube_geom) continue;
      int other=a==g->cube_geom?b:a;
      mjtNum wrench[6];
      mj_contactForce(m,d,k,wrench);
      if (wrench[0]<.0001) continue;
      if (other==g->table_geom) {table=1.; continue;}
      double alignment=c->frame[0]*palm[1]+c->frame[1]*palm[4]+c->frame[2]*palm[7];
      if (a==g->cube_geom) alignment=-alignment;
      if (other==g->pad_geom[0] && alignment>.45) normal[0]+=wrench[0]*alignment;
      if (other==g->pad_geom[1] && alignment<-.45) normal[1]-=wrench[0]*alignment;
    }
    mju_copy3(result,pos);
    result[3]=quat[1];result[4]=quat[2];result[5]=quat[3];result[6]=quat[0];
    result[7]=fmax(0,d->qpos[g->qadr[0]]+d->qpos[g->qadr[1]]);
    result[8]=normal[0];result[9]=normal[1];result[10]=table;
    const mjtNum *size=m->geom_size+3*g->cube_geom;
    const double top=m->geom_pos[3*g->table_geom+2]+m->geom_size[3*g->table_geom+2];
    result[11]=fmax(0,pos[2]-top-size[0]*fabs(mat[6])-size[1]*fabs(mat[7])-size[2]*fabs(mat[8]));
    mjtNum velocity[6];mj_objectVelocity(m,d,mjOBJ_BODY,g->cube,velocity,0);
    result[12]=mju_norm3(velocity+3);
    result[13]=d->time;
  }
  return 1;
}
