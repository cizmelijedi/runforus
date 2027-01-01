#include <cmath>
#include <cstdio>
#include <vector>
#include <algorithm>
#include <cstdlib>
using namespace std;
struct V{
 float x,y,z;
 V operator*(float t)const{return{x*t,y*t,z*t};}
 V operator+(V t)const{return{x+t.x,y+t.y,z+t.z};}
 V operator-(V t)const{return{x-t.x,y-t.y,z-t.z};}
 float dot(V t)const{return x*t.x+y*t.y+z*t.z;}
 V cross(V t)const{return {y*t.z-z*t.y,z*t.x-x*t.z,x*t.y-y*t.x};}
 V unit()const{return *this*(1.f/sqrtf(max(1e-18f,dot(*this))));}
 float &operator[](int i){return (&x)[i];}
};
V low(V a,V b){return{min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
V high(V a,V b){return{max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct F{V a,b,c,p,u,v;};
struct Node{V a,b;int i,n,l,r;};
vector<F> fs;
vector<Node> ns;
int build(int first,int n){
 int idx=ns.size();ns.push_back({});
 V a={100,100,100},b=a*-1;
 for(int i=first;i<first+n;i++){a=low(a,fs[i].u);b=high(b,fs[i].v);}
 Node &node=ns[idx];node={a,b,first,n,0,0};
 if(n<=6)return idx;
 V delta=b-a;int k=delta.x>delta.y?0:1;if(delta.z>delta[k])k=2;
 int mid=first+n/2;
 nth_element(fs.begin()+first,fs.begin()+mid,fs.begin()+first+n,[k](F x,F y){return x.p[k]<y.p[k];});
 node.l=build(first,mid-first);node.r=build(mid,n-(mid-first));return idx;
}
struct Ray{
 V o,d,inv;
 Ray(V p,V dir):o(p),d(dir),inv{1/dir.x,1/dir.y,1/dir.z}{}
 bool hit(float &dist,int i=0,bool any=false){
  Node &n=ns[i];V lo=n.a-o,hi=n.b-o;
  float a=lo.x*inv.x,b=hi.x*inv.x;float u=min(a,b),v=max(a,b);
  a=lo.y*inv.y;b=hi.y*inv.y;u=max(u,min(a,b));v=min(v,max(a,b));
  a=lo.z*inv.z;b=hi.z*inv.z;u=max(u,min(a,b));v=min(v,max(a,b));
  if(v<max(u,.00001f)||u>dist)return false;
  bool got=false;
  if(n.l){got=hit(dist,n.l,any);if(got&&any)return true;return hit(dist,n.r,any)||got;}
  for(int k=n.i;k<n.i+n.n;k++){
   const F &f=fs[k];V h=d.cross(f.c),s=o-f.a;float det=f.b.dot(h);if(abs(det)<1e-11f)continue;
   float invD=1/det,x=s.dot(h)*invD;if(x<0||x>1)continue;
   V q=s.cross(f.b);float y=d.dot(q)*invD;if(y<0||x+y>1)continue;
   float t=f.c.dot(q)*invD;if(t<dist&&t>.000005f){dist=t;got=true;if(any)return true;}
  }
  return got;
 }
};
float clamp01(float t){return min(1.f,max(0.f,t));}
float frac(float x){return x-floorf(x);}
float randtype(float x){return frac(1324.692f*sinf(x*11.483f));}
float occlude(V p,V n,int count,float phase,bool floor){
 float value=0,sum=0;
 for(int i=0;i<count;i++){
  float k=i*2.399963f+phase,y=(i+.5f)/count,s=sqrtf(1-y*y);V d={s*cosf(k),y,s*sinf(k)};
  if(d.dot(n)<0)d=d*-1;
  float a=d.dot(n);float dist=.96;
  Ray r(p,d);
  if(!floor&&d.y<0&&p.y>0&&p.z<18.8)dist=min(dist,max(.0f,-p.y/d.y));
  r.hit(dist);
  sum+=a;value+=a*max(0.f,1/(1+5.f*dist)-.17f);
 }
 return 1-value/max(.001f,sum);
}
V light=V{-1,.465,-.41}.unit();
float sunlight(V p,V n,int count,float aperture){
 float b=light.dot(n);if(b<=0)return 0;
 int c=0;
 for(int k=0;k<count;k++){
  float t=k*2.399963f,a=sqrtf((k+.5)/count)*aperture;V d=light+V{0,cosf(t)*a,sinf(t)*a};
  float dist=16;
  if(!Ray(p,d).hit(dist,0,true))c++;
 }
 return float(c)/count;
}
unsigned char packColor(float t){return roundf(255*clamp01(t));}
unsigned char srgb(float linear){return packColor(powf(max(0.f,linear),1/2.2f));}
int main(int argc,char**argv){
 FILE*f=fopen("env.dat","rb");int n,m,last,end;fread(&n,4,1,f);fread(&m,4,1,f);fread(&last,4,1,f);fread(&end,4,1,f);
 vector<V> P(n),N(n),C(n);vector<int>I(m*3);for(auto &x:{&P,&N,&C})fread(x->data(),12,n,f);fread(I.data(),4,m*3,f);fclose(f);
 ns.reserve(end*3);
 for(int i=0;i<end;i++){
  V a=P[I[3*i]],b=P[I[3*i+1]],c=P[I[3*i+2]];
  fs.push_back({a,b-a,c-a,(a+b+c)*.33333,low(low(a,b),c),high(high(a,b),c)});
 }
 build(0,end);vector<unsigned char>colors(n*3);
 #pragma omp parallel for schedule(dynamic,96) num_threads(7)
 for(int i=0;i<n;i++){
  V p=P[i],n=N[i],c=C[i];bool outside=i>=last;
  float top=n.y*.5f+.5f,l=light.dot(n),window=clamp01(.5f-.1f*p.x);
  float ambient=(p.x>4.87 || p.z>5.5?.655:.46)+.39*top+.23*window+.12*max(l,.0f)+.09*clamp01(p.y*.44);
  float ao=outside?1:occlude(p+n*.002f,n,36,.134,false);
  float sun=outside?.32:sunlight(p+n*.002f,n,9,.023);
  float z=outside?(.74+.4*top):ambient*powf(ao,1.27f);
  float direct=sun*(.17+max(0.f,l)*.94);
  float bounce=.06f*window;
  V lum={z*(.99f+bounce)+direct,z*(.966f+bounce*.76f)+direct*.82f,z*(1.02f-.079f*top)+direct*.53f};
  for(int k=0;k<3;k++)colors[i*3+k]=srgb(c[k]*lum[k]+(outside?.056f:.001f));
 }
 f=fopen("src/room.rgb","wb");fwrite(colors.data(),1,n*3,f);fclose(f);
 if(argc>1)return 0;
 const int w=1024,h=1152;
 vector<float>A(w*h),S(w*h);vector<unsigned char>pic(w*h*3);
 #pragma omp parallel for schedule(dynamic,1) num_threads(7)
 for(int j=0;j<h;j++)for(int i=0;i<w;i++){
  V p={(i+.5f)*9.8f/w-4.9f,.001f,(j+.5f)*11.2f/h-5.6f};int k=j*w+i;
  S[k]=sunlight(p,{0,1,0},12,.021);A[k]=occlude(p,{0,1,0},13,6.28*randtype(k%719),true);
 }
 for(int j=0;j<h;j++)for(int i=0;i<w;i++){
  float ao=0,l=0,sum=0,ws=0;
  for(int a=-3;a<=3;a++)for(int b=-3;b<=3;b++){
   int k=clamp(j+a,0,h-1)*w+clamp(i+b,0,w-1);float t=expf(-.29f*(a*a+b*b)),u=powf(t,1.7);
   ao+=t*A[k];l+=u*S[k];sum+=t;ws+=u;
  }
  int index=j*w+i;
  ao=.72f*ao/sum+.28f*A[index];l=.85*l/ws+.15*S[index];
  float x=i/1024.f,z=j/1152.f;
  float row=floorf(z*37),line=frac(z*37),u=x*5+.349f*row,v=frac(u),id=row*17+floorf(u);
  float grain=sin(413*z+sin(8*x)*7+sin(59*x+35*z)*.8)*.01+.024*sin(1249*z+sin(53*x+row)*1.47f+sin(7*x+id)*8)+.019*(randtype(i*3+j%107)-.5);
  float seam=(v<.0042||line<.024?-.184f:(line<.048||v<.009?.052f:0));
  float shade=(.917f+.147f*randtype(id)+grain+seam)*powf(ao,1.295f);
  float b=.681+.248*(1-x)+.069*cos((z-.48)*4);
  // A striped reading rug at the rear.
  float rx=(x-.5)*9.8f,rz=(z-.5)*11.2-4.49f;
  float d=sqrtf(powf(max(0.f,abs(rx)-1.321f),2)+powf(max(0.f,abs(rz)-.498f),2));
  V wood={.694,.39,.174};
  if(d<.272){
   shade=powf(ao,1.05f)*(.98+.046*randtype(index%389));
   wood=V{.073,.387,.417};if(d>.187)wood=V{.032,.229,.285};else if(d>.166)wood=V{.97,.707,.324};
   if(d<.093&&abs(abs(rz)-.407)<.055)wood=V{.91,.59,.148};
   if(d<.055&&abs(frac((rx+.41)*1.4)-.5)+abs(rz*1.67)<.299)wood=V{.98,.747,.44};
  }
  V lum={b+1.112f*l,b*.969f+.87f*l,b*1.02f+.634f*l};
  for(int k=0;k<3;k++)pic[index*3+k]=srgb(wood[k]*shade*lum[k]);
 }
 f=fopen("floor.raw","wb");fwrite(pic.data(),1,pic.size(),f);fclose(f);
}

