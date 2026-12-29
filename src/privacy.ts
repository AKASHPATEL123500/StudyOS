import type {SharedProfile} from './types';

export const emptySharedProfile=():SharedProfile=>({
 shareProfile:false,
 displayName:'',
 email:'',
 shareLocation:false,
});

export function isSharedProfile(value:unknown):value is SharedProfile{
 if(!value||typeof value!=='object')return false;
 const profile=value as Record<string,unknown>;
 if(typeof profile.shareProfile!=='boolean'||typeof profile.shareLocation!=='boolean'||typeof profile.displayName!=='string'||typeof profile.email!=='string')return false;
 if(profile.location===undefined)return true;
 if(!profile.location||typeof profile.location!=='object')return false;
 const location=profile.location as Record<string,unknown>;
 return Number.isFinite(location.latitude)&&Number.isFinite(location.longitude)
  &&Number.isFinite(location.accuracy)&&Number.isFinite(location.sharedAt)
  &&Number(location.latitude)>=-90&&Number(location.latitude)<=90
  &&Number(location.longitude)>=-180&&Number(location.longitude)<=180
  &&Number(location.accuracy)>=0&&Number(location.sharedAt)>0;
}

export function sanitizeSharedProfile(value:unknown):SharedProfile{
 if(!isSharedProfile(value))return emptySharedProfile();
 return {
  shareProfile:value.shareProfile,
  displayName:value.shareProfile?value.displayName:'',
  email:value.shareProfile?value.email:'',
  shareLocation:value.shareLocation,
  ...(value.shareLocation&&value.location?{location:value.location}:{}),
 };
}
