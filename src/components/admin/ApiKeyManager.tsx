
import { useState, useEffect } from "react";
import { apiKeyService } from "@/services/apiKeyService";
import { plantService } from "@/services/plantService";
import { userService } from "@/services/userService";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Key, 
  PlusCircle, 
  Copy, 
  Eye, 
  EyeOff, 
  Trash2, 
  XCircle, 
  CheckCircle, 
  AlertTriangle,
  FileText,
  TestTube,
  Power,
  Lock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type ApiKey = Database["public"]["Tables"]["api_keys"]["Row"];
type PowerPlant = Database["public"]["Tables"]["power_plants"]["Row"];

export function ApiKeyManager() {
  const [keys, setKeys] = useState<any[]>([]);
  const [plants, setPlants] = useState<PowerPlant[]>([]);
  const [userPlantIds, setUserPlantIds] = useState<string[]>([]);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newKey, setNewKey] = useState<any | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [testResponse, setTestResponse] = useState<any>(null);
  const [testLoading, setTestLoading] = useState(false);
  const [credentialsSaved, setCredentialsSaved] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    plant_id: "",
    key_name: "",
    description: "",
    expires_at: "",
  });

  const [testData, setTestData] = useState({
    api_key: "",
    api_password: "",
    power_output_mw: "12.5",
    water_flow_m3s: "2.3",
    efficiency: "85.5",
    temperature_c: "18.2",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Get current user profile and permissions
      const profile = await userService.getCurrentUserProfile();
      const isSuperAdmin = profile.role === "superadmin";
      setIsSuperAdmin(isSuperAdmin);

      // Get user's assigned plants
      let assignedPlantIds: string[] = [];
      if (!isSuperAdmin) {
        const userPlants = await userService.getUserPlants(profile.id);
        assignedPlantIds = userPlants.map(up => up.plant_id);
        setUserPlantIds(assignedPlantIds);
      }

      // Load all data
      const [allKeys, allPlants] = await Promise.all([
        apiKeyService.getAll(),
        plantService.getAll(),
      ]);

      // Filter data based on user permissions
      if (isSuperAdmin) {
        // Superadmin sees everything
        setKeys(allKeys);
        setPlants(allPlants);
      } else {
        // Regular users only see their plants' API keys
        const filteredKeys = allKeys.filter(key => 
          assignedPlantIds.includes(key.plant_id)
        );
        const filteredPlants = allPlants.filter(plant => 
          assignedPlantIds.includes(plant.id)
        );
        
        setKeys(filteredKeys);
        setPlants(filteredPlants);
      }
    } catch (error) {
      console.error("Error loading data:", error);
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.plant_id) {
      toast({
        title: "Error",
        description: "Please select a plant",
        variant: "destructive",
      });
      return;
    }

    // Verify user has access to this plant
    if (!isSuperAdmin && !userPlantIds.includes(formData.plant_id)) {
      toast({
        title: "Error",
        description: "You don't have permission to create API keys for this plant",
        variant: "destructive",
      });
      return;
    }

    try {
      const key = await apiKeyService.create(formData);
      setNewKey(key);
      setCredentialsSaved(false);
      toast({
        title: "Success",
        description: "API key and password created successfully. Copy them now - they won't be shown again!",
      });
      resetForm();
      loadData();
    } catch (error) {
      console.error("Error creating API key:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create API key",
        variant: "destructive",
      });
    }
  };

  const handleRevoke = async (id: string) => {
    if (!confirm("Are you sure you want to revoke this API key? It will stop working immediately.")) return;

    try {
      await apiKeyService.revoke(id);
      toast({
        title: "Success",
        description: "API key revoked successfully",
      });
      loadData();
    } catch (error) {
      console.error("Error revoking API key:", error);
      toast({
        title: "Error",
        description: "Failed to revoke API key",
        variant: "destructive",
      });
    }
  };

  const handleActivate = async (id: string) => {
    try {
      await apiKeyService.activate(id);
      toast({
        title: "Success",
        description: "API key activated successfully",
      });
      loadData();
    } catch (error) {
      console.error("Error activating API key:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to activate API key",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this API key? This cannot be undone.")) return;

    try {
      await apiKeyService.delete(id);
      toast({
        title: "Success",
        description: "API key deleted successfully",
      });
      loadData();
    } catch (error) {
      console.error("Error deleting API key:", error);
      toast({
        title: "Error",
        description: "Failed to delete API key",
        variant: "destructive",
      });
    }
  };

  const handleTestApi = async (e: React.FormEvent) => {
    e.preventDefault();
    setTestLoading(true);
    setTestResponse(null);

    try {
      const response = await fetch("/api/production-data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": testData.api_key,
          "X-API-Password": testData.api_password,
        },
        body: JSON.stringify({
          power_output_mw: parseFloat(testData.power_output_mw),
          water_flow_m3s: parseFloat(testData.water_flow_m3s),
          efficiency: parseFloat(testData.efficiency),
          temperature_c: parseFloat(testData.temperature_c),
        }),
      });

      const data = await response.json();
      setTestResponse({ status: response.status, ...data });

      if (response.ok) {
        toast({
          title: "Success",
          description: "API test successful",
        });
      } else {
        toast({
          title: "Error",
          description: data.error || "API test failed",
          variant: "destructive",
        });
      }
    } catch (error) {
      setTestResponse({ error: error instanceof Error ? error.message : "Request failed" });
      toast({
        title: "Error",
        description: "Failed to test API",
        variant: "destructive",
      });
    } finally {
      setTestLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: `${label} copied to clipboard`,
    });
  };

  const toggleKeyVisibility = (id: string) => {
    setVisibleKeys(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const resetForm = () => {
    setFormData({
      plant_id: "",
      key_name: "",
      description: "",
      expires_at: "",
    });
    setCredentialsSaved(false);
  };

  const maskApiKey = (key: string) => {
    return `${key.substring(0, 10)}${"*".repeat(key.length - 10)}`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isExpired = (dateString: string | null) => {
    if (!dateString) return false;
    return new Date(dateString) < new Date();
  };

  const getPlantBadgeVariant = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      operational: "default",
      offline: "destructive",
      maintenance: "secondary",
    };
    return variants[status] || "secondary";
  };

  return (
    <Tabs defaultValue="keys" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="keys" className="gap-2">
          <Key className="w-4 h-4" />
          API Keys
        </TabsTrigger>
        <TabsTrigger value="docs" className="gap-2">
          <FileText className="w-4 h-4" />
          Documentation
        </TabsTrigger>
        <TabsTrigger value="test" className="gap-2">
          <TestTube className="w-4 h-4" />
          Test API
        </TabsTrigger>
      </TabsList>

      <TabsContent value="keys" className="space-y-4 mt-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                API Key Management
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {isSuperAdmin 
                  ? "Viewing all API keys across all plants" 
                  : `Viewing API keys for your ${plants.length} assigned plant${plants.length !== 1 ? 's' : ''}`}
              </p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) {
                resetForm();
                setNewKey(null);
              }
            }}>
              <DialogTrigger asChild>
                <Button className="gap-2" disabled={plants.length === 0}>
                  <PlusCircle className="w-4 h-4" />
                  Generate API Key
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-xl">
                    {newKey ? "🔐 Save Your Credentials Now!" : "Generate New API Key"}
                  </DialogTitle>
                </DialogHeader>
                
                {newKey ? (
                  <div className="space-y-6">
                    <Alert variant="destructive" className="border-2">
                      <AlertTriangle className="w-5 h-5" />
                      <AlertDescription className="text-base">
                        <strong className="text-lg block mb-2">⚠️ CRITICAL: Save Both Credentials Now!</strong>
                        <p className="mb-2">For security reasons, these credentials are shown <strong>ONLY ONCE</strong>.</p>
                        <p>After closing this dialog, the password <strong>CANNOT</strong> be retrieved. You'll need to revoke and create a new key.</p>
                      </AlertDescription>
                    </Alert>
                    
                    <div className="space-y-5 p-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-500 rounded-lg">
                            <Key className="w-5 h-5 text-white" />
                          </div>
                          <Label className="text-lg font-semibold">API Key</Label>
                        </div>
                        <div className="flex gap-2">
                          <Input
                            value={newKey.api_key}
                            readOnly
                            className="font-mono text-base bg-white dark:bg-gray-900 border-2 h-12"
                          />
                          <Button
                            type="button"
                            size="lg"
                            className="gap-2 bg-blue-600 hover:bg-blue-700 min-w-[120px]"
                            onClick={() => {
                              copyToClipboard(newKey.api_key, "API Key");
                              toast({
                                title: "✅ API Key Copied!",
                                description: "Don't forget to also copy the password below",
                              });
                            }}
                          >
                            <Copy className="w-5 h-5" />
                            Copy Key
                          </Button>
                        </div>
                      </div>

                      <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-700 to-transparent"></div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-500 rounded-lg">
                            <Lock className="w-5 h-5 text-white" />
                          </div>
                          <Label className="text-lg font-semibold">API Password</Label>
                        </div>
                        <div className="flex gap-2">
                          <Input
                            value={newKey.plain_password}
                            readOnly
                            className="font-mono text-base bg-white dark:bg-gray-900 border-2 h-12"
                          />
                          <Button
                            type="button"
                            size="lg"
                            className="gap-2 bg-purple-600 hover:bg-purple-700 min-w-[120px]"
                            onClick={() => {
                              copyToClipboard(newKey.plain_password, "API Password");
                              toast({
                                title: "✅ Password Copied!",
                                description: "Make sure you've also copied the API Key above",
                              });
                            }}
                          >
                            <Copy className="w-5 h-5" />
                            Copy Password
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Plant</p>
                        <p className="text-base font-semibold">
                          {newKey.power_plants?.name || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Key Name</p>
                        <p className="text-base font-semibold">{newKey.key_name}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Created</p>
                        <p className="text-base">{formatDate(newKey.created_at)}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Status</p>
                        <Badge variant="default" className="w-fit">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Active
                        </Badge>
                      </div>
                    </div>

                    <div className="space-y-4 p-4 bg-yellow-50 dark:bg-yellow-950/20 border-2 border-yellow-300 dark:border-yellow-700 rounded-lg">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id="credentials-saved"
                          checked={credentialsSaved}
                          onChange={(e) => setCredentialsSaved(e.target.checked)}
                          className="mt-1 w-5 h-5 cursor-pointer"
                        />
                        <label htmlFor="credentials-saved" className="cursor-pointer text-base">
                          <strong className="block mb-1">I confirm that I have securely saved both credentials</strong>
                          <span className="text-sm text-muted-foreground">
                            I understand that after closing this dialog, I will <strong>NOT</strong> be able to retrieve the password again.
                          </span>
                        </label>
                      </div>
                    </div>

                    <Button
                      className="w-full h-12 text-base font-semibold"
                      onClick={() => {
                        setIsDialogOpen(false);
                        setNewKey(null);
                        setCredentialsSaved(false);
                      }}
                      disabled={!credentialsSaved}
                    >
                      {credentialsSaved ? "✓ Close - Credentials Saved" : "⚠️ Please Confirm Above First"}
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleCreate} className="space-y-4">
                    <Alert>
                      <Lock className="w-4 h-4" />
                      <AlertDescription>
                        A secure API Key and Password will be automatically generated. Both are required for authentication.
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-2">
                      <Label htmlFor="plant_id">Plant *</Label>
                      <Select
                        value={formData.plant_id}
                        onValueChange={(value) => {
                          const selectedPlant = plants.find(p => p.id === value);
                          setFormData({ 
                            ...formData, 
                            plant_id: value,
                            key_name: selectedPlant ? `${selectedPlant.name} API Key` : ""
                          });
                        }}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a plant" />
                        </SelectTrigger>
                        <SelectContent>
                          {plants.map((plant) => {
                            const hasActiveKey = keys.some(
                              k => k.plant_id === plant.id && k.is_active
                            );
                            return (
                              <SelectItem 
                                key={plant.id} 
                                value={plant.id}
                                disabled={hasActiveKey}
                              >
                                <div className="flex items-center gap-2">
                                  <span>{plant.name}</span>
                                  {hasActiveKey && (
                                    <Badge variant="secondary" className="text-xs">
                                      Has Key
                                    </Badge>
                                  )}
                                </div>
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="key_name">Key Name *</Label>
                      <Input
                        id="key_name"
                        placeholder="e.g., Plant 1 Production Key"
                        value={formData.key_name}
                        onChange={(e) => setFormData({ ...formData, key_name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        placeholder="What will this API key be used for?"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="expires_at">Expiration Date (Optional)</Label>
                      <Input
                        id="expires_at"
                        type="datetime-local"
                        value={formData.expires_at}
                        onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Generate Credentials</Button>
                    </div>
                  </form>
                )}
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center py-8 text-muted-foreground">Loading API keys...</p>
            ) : plants.length === 0 ? (
              <Alert>
                <AlertTriangle className="w-4 h-4" />
                <AlertDescription>
                  You don't have any plants assigned to your account. Please contact an administrator to get access to plants.
                </AlertDescription>
              </Alert>
            ) : keys.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">
                No API keys found for your plants. Generate your first key to get started.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Plant</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>API Key</TableHead>
                      <TableHead>Password</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Usage</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Expires</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {keys.map((key) => (
                      <TableRow key={key.id}>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <span className="font-medium">
                              {key.power_plants?.name || "—"}
                            </span>
                            {key.power_plants && (
                              <Badge 
                                variant={getPlantBadgeVariant(key.power_plants.status)}
                                className="w-fit text-xs"
                              >
                                {key.power_plants.type}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {key.key_name}
                          {key.description && (
                            <p className="text-sm text-muted-foreground">{key.description}</p>
                          )}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          <div className="flex items-center gap-2">
                            <span>
                              {visibleKeys.has(key.id) ? key.api_key : maskApiKey(key.api_key)}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleKeyVisibility(key.id)}
                            >
                              {visibleKeys.has(key.id) ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(key.api_key, "API Key")}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="gap-1">
                            <Lock className="w-3 h-3" />
                            Protected
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {isExpired(key.expires_at) ? (
                            <Badge variant="destructive">Expired</Badge>
                          ) : key.is_active ? (
                            <Badge variant="default">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              <XCircle className="w-3 h-3 mr-1" />
                              Revoked
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>{key.usage_count || 0} calls</TableCell>
                        <TableCell className="text-sm">{formatDate(key.created_at)}</TableCell>
                        <TableCell className="text-sm">
                          {key.expires_at ? (
                            <span className={isExpired(key.expires_at) ? "text-destructive" : ""}>
                              {formatDate(key.expires_at)}
                            </span>
                          ) : (
                            "Never"
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {key.is_active ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRevoke(key.id)}
                                title="Revoke"
                              >
                                <XCircle className="w-4 h-4 text-orange-500" />
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleActivate(key.id)}
                                title="Activate"
                              >
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(key.id)}
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="docs" className="space-y-4 mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              API Documentation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 prose prose-sm max-w-none">
            <Alert>
              <Lock className="w-4 h-4" />
              <AlertDescription>
                <strong>Two-Factor Authentication:</strong> Each API call requires both an API Key AND an API Password for security.
              </AlertDescription>
            </Alert>

            <div>
              <h3 className="text-lg font-semibold mb-2">Authentication</h3>
              <p className="text-sm text-muted-foreground mb-3">
                All requests require two authentication headers:
              </p>
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <code className="text-sm block">X-API-Key: your-api-key</code>
                <code className="text-sm block">X-API-Password: your-api-password</code>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Endpoint</h3>
              <div className="bg-muted p-4 rounded-lg">
                <code className="text-sm">
                  POST {window.location.origin}/api/production-data
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Example Request (cURL)</h3>
              <div className="bg-muted p-4 rounded-lg overflow-x-auto">
                <pre className="text-sm">
{`curl -X POST ${window.location.origin}/api/production-data \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: sk_your_api_key_here" \\
  -H "X-API-Password: your_api_password_here" \\
  -d '{
    "power_output_mw": 12.5,
    "water_flow_m3s": 2.3,
    "efficiency": 85.5,
    "temperature_c": 18.2
  }'`}
                </pre>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Python Example</h3>
              <div className="bg-muted p-4 rounded-lg overflow-x-auto">
                <pre className="text-sm">
{`import requests

response = requests.post(
    "${window.location.origin}/api/production-data",
    headers={
        "Content-Type": "application/json",
        "X-API-Key": "sk_your_api_key",
        "X-API-Password": "your_api_password"
    },
    json={
        "power_output_mw": 12.5,
        "water_flow_m3s": 2.3,
        "efficiency": 85.5,
        "temperature_c": 18.2
    }
)

print(response.json())`}
                </pre>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Response Format</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-semibold mb-2">Success (200)</p>
                  <div className="bg-muted p-4 rounded-lg">
                    <pre className="text-sm">
{`{
  "success": true,
  "message": "Production data saved successfully",
  "data": {
    "log_id": "uuid",
    "plant_id": "uuid",
    "timestamp": "2025-11-21T10:30:00Z"
  }
}`}
                    </pre>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold mb-2">Error (401)</p>
                  <div className="bg-muted p-4 rounded-lg">
                    <pre className="text-sm">
{`{
  "success": false,
  "error": "Invalid API credentials"
}`}
                    </pre>
                  </div>
                </div>
              </div>
            </div>

            <Alert>
              <AlertTriangle className="w-4 h-4" />
              <AlertDescription className="text-sm">
                <strong>Security Best Practices:</strong>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Never share or commit API credentials to version control</li>
                  <li>Store credentials securely in environment variables</li>
                  <li>Rotate credentials regularly</li>
                  <li>Use HTTPS only in production</li>
                  <li>Monitor API usage for suspicious activity</li>
                </ul>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="test" className="space-y-4 mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="w-5 h-5" />
              Test API Endpoint
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleTestApi} className="space-y-4">
              <Alert>
                <Lock className="w-4 h-4" />
                <AlertDescription>
                  Both API Key and Password are required for authentication
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="test_api_key" className="flex items-center gap-2">
                    <Key className="w-4 h-4" />
                    API Key *
                  </Label>
                  <Input
                    id="test_api_key"
                    type="password"
                    placeholder="sk_..."
                    value={testData.api_key}
                    onChange={(e) => setTestData({ ...testData, api_key: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="test_api_password" className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    API Password *
                  </Label>
                  <Input
                    id="test_api_password"
                    type="password"
                    placeholder="Password"
                    value={testData.api_password}
                    onChange={(e) => setTestData({ ...testData, api_password: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="test_power">Power Output (MW) *</Label>
                  <Input
                    id="test_power"
                    type="number"
                    step="0.01"
                    value={testData.power_output_mw}
                    onChange={(e) => setTestData({ ...testData, power_output_mw: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="test_flow">Water Flow (m³/s)</Label>
                  <Input
                    id="test_flow"
                    type="number"
                    step="0.01"
                    value={testData.water_flow_m3s}
                    onChange={(e) => setTestData({ ...testData, water_flow_m3s: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="test_efficiency">Efficiency (%)</Label>
                  <Input
                    id="test_efficiency"
                    type="number"
                    step="0.1"
                    value={testData.efficiency}
                    onChange={(e) => setTestData({ ...testData, efficiency: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="test_temp">Temperature (°C)</Label>
                  <Input
                    id="test_temp"
                    type="number"
                    step="0.1"
                    value={testData.temperature_c}
                    onChange={(e) => setTestData({ ...testData, temperature_c: e.target.value })}
                  />
                </div>
              </div>

              <Button type="submit" disabled={testLoading} className="w-full">
                {testLoading ? "Testing..." : "Test API Call"}
              </Button>
            </form>

            {testResponse && (
              <div className="mt-6 space-y-2">
                <Label>Response</Label>
                <div className={`p-4 rounded-lg ${testResponse.success ? "bg-green-500/10 border border-green-500/20" : "bg-destructive/10 border border-destructive/20"}`}>
                  <div className="flex items-start gap-2 mb-2">
                    {testResponse.success ? (
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-destructive mt-0.5" />
                    )}
                    <div>
                      <p className="font-semibold">
                        {testResponse.success ? "Success" : "Error"} ({testResponse.status || "N/A"})
                      </p>
                      {testResponse.message && (
                        <p className="text-sm text-muted-foreground">{testResponse.message}</p>
                      )}
                      {testResponse.error && (
                        <p className="text-sm text-destructive">{testResponse.error}</p>
                      )}
                    </div>
                  </div>
                  <pre className="text-sm bg-background/50 p-3 rounded mt-2 overflow-x-auto">
                    {JSON.stringify(testResponse, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
