
import { useState, useEffect } from "react";
import { userService } from "@/services/userService";
import { plantService } from "@/services/plantService";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Users, Shield, Plus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type PowerPlant = Database["public"]["Tables"]["power_plants"]["Row"];

export function UserManager() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [plants, setPlants] = useState<PowerPlant[]>([]);
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [userPlants, setUserPlants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPlantId, setSelectedPlantId] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersData, plantsData] = await Promise.all([
        userService.getAllUsers(),
        plantService.getAll(),
      ]);
      setUsers(usersData);
      setPlants(plantsData);
    } catch (error) {
      console.error("Error loading data:", error);
      toast({
        title: "Error",
        description: "Failed to load users and plants",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadUserPlants = async (userId: string) => {
    try {
      const plants = await userService.getUserPlants(userId);
      setUserPlants(plants);
    } catch (error) {
      console.error("Error loading user plants:", error);
      toast({
        title: "Error",
        description: "Failed to load user plants",
        variant: "destructive",
      });
    }
  };

  const handleUserClick = async (user: Profile) => {
    setSelectedUser(user);
    await loadUserPlants(user.id);
    setIsDialogOpen(true);
  };

  const handleAssignPlant = async () => {
    if (!selectedUser || !selectedPlantId) return;

    try {
      await userService.assignPlantToUser(selectedUser.id, selectedPlantId);
      toast({
        title: "Success",
        description: "Plant assigned successfully",
      });
      await loadUserPlants(selectedUser.id);
      setSelectedPlantId("");
    } catch (error) {
      console.error("Error assigning plant:", error);
      toast({
        title: "Error",
        description: "Failed to assign plant",
        variant: "destructive",
      });
    }
  };

  const handleRemovePlant = async (plantId: string) => {
    if (!selectedUser) return;

    try {
      await userService.removePlantFromUser(selectedUser.id, plantId);
      toast({
        title: "Success",
        description: "Plant removed successfully",
      });
      await loadUserPlants(selectedUser.id);
    } catch (error) {
      console.error("Error removing plant:", error);
      toast({
        title: "Error",
        description: "Failed to remove plant",
        variant: "destructive",
      });
    }
  };

  const handleRoleChange = async (userId: string, newRole: "user" | "superadmin") => {
    try {
      await userService.updateUserRole(userId, newRole);
      toast({
        title: "Success",
        description: "User role updated successfully",
      });
      await loadData();
    } catch (error) {
      console.error("Error updating role:", error);
      toast({
        title: "Error",
        description: "Failed to update user role",
        variant: "destructive",
      });
    }
  };

  const getRoleBadge = (role: string | null) => {
    if (role === "superadmin") {
      return (
        <Badge variant="default" className="bg-purple-600">
          <Shield className="w-3 h-3 mr-1" />
          Superadmin
        </Badge>
      );
    }
    return <Badge variant="secondary">User</Badge>;
  };

  const availablePlants = plants.filter(
    (plant) => !userPlants.some((up) => up.plant_id === plant.id)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          User Management
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-center py-8 text-muted-foreground">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="text-center py-8 text-muted-foreground">No users found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Full Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Assigned Plants</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.email}</TableCell>
                  <TableCell>{user.full_name || "—"}</TableCell>
                  <TableCell>{getRoleBadge(user.role)}</TableCell>
                  <TableCell>
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => handleUserClick(user)}
                    >
                      View/Manage
                    </Button>
                  </TableCell>
                  <TableCell className="text-right">
                    <Select
                      value={user.role || "user"}
                      onValueChange={(value) => handleRoleChange(user.id, value as "user" | "superadmin")}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="superadmin">Superadmin</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                Manage Plants for {selectedUser?.email}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Assign New Plant</Label>
                <div className="flex gap-2">
                  <Select value={selectedPlantId} onValueChange={setSelectedPlantId}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select a plant..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availablePlants.map((plant) => (
                        <SelectItem key={plant.id} value={plant.id}>
                          {plant.name} - {plant.location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={handleAssignPlant}
                    disabled={!selectedPlantId}
                    className="gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Assign
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Assigned Plants ({userPlants.length})</Label>
                {userPlants.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center border rounded-md">
                    No plants assigned yet
                  </p>
                ) : (
                  <div className="space-y-2">
                    {userPlants.map((userPlant) => (
                      <div
                        key={userPlant.id}
                        className="flex items-center justify-between p-3 border rounded-md"
                      >
                        <div>
                          <p className="font-medium">{userPlant.power_plants?.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {userPlant.power_plants?.location} • {userPlant.power_plants?.capacity_mw} MW
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemovePlant(userPlant.plant_id)}
                        >
                          <X className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
