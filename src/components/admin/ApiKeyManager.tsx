
import { useState, useEffect } from "react";
import { apiKeyService } from "@/services/apiKeyService";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Code,
  TestTube
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type ApiKey = Database["public"]["Tables"]["api_keys"]["Row"];

export function ApiKeyManager() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newKey, setNewKey] = useState<ApiKey | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [testResponse, setTestResponse] = useState<any>(null);
  const [testLoading, setTestLoading] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    key_name: "",
    description: "",
    expires_at: "",
  });

  const [testData, setTestData] = useState({
    api_key: "",
    plant_name: "Hydroelectric Plant 1",
    power_output_mw: "12.5",
    water_flow_m3s: "2.3",
    efficiency: "85.5",
    temperature_c: "18.2",
  });

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    try {
      setLoading(true);
      const data = await apiKeyService.getAll();
      setKeys(data);
    } catch (error) {
      console.error("Error loading API keys:", error);
      toast({
        title: "Error",
        description: "Failed to load API keys",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const key = await apiKeyService.create(formData);
      setNewKey(key);
      toast({
        title: "Success",
        description: "API key created successfully. Copy it now - it won't be shown again!",
      });
      resetForm();
      loadKeys();
    } catch (error) {
      console.error("Error creating API key:", error);
      toast({
        title: "Error",
        description: "Failed to create API key",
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
      loadKeys();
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
      loadKeys();
    } catch (error) {
      console.error("Error activating API key:", error);
      toast({
        title: "Error",
        description: "Failed to activate API key",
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
      loadKeys();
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
        },
        body: JSON.stringify({
          plant_name: testData.plant_name,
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "API key copied to clipboard",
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
      key_name: "",
      description: "",
      expires_at: "",
    });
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
            <CardTitle className="flex items-center gap-2">
              <Key className="w-5 h-5" />
              API Key Management
            </CardTitle>
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) {
                resetForm();
                setNewKey(null);
              }
            }}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <PlusCircle className="w-4 h-4" />
                  Generate API Key
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Generate New API Key</DialogTitle>
                </DialogHeader>
                
                {newKey ? (
                  <div className="space-y-4">
                    <Alert>
                      <AlertTriangle className="w-4 h-4" />
                      <AlertDescription>
                        <strong>Important:</strong> Copy this API key now. For security reasons, it won't be shown again!
                      </AlertDescription>
                    </Alert>
                    
                    <div className="space-y-2">
                      <Label>Your New API Key</Label>
                      <div className="flex gap-2">
                        <Input
                          value={newKey.api_key}
                          readOnly
                          className="font-mono text-sm"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => copyToClipboard(newKey.api_key)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                      <div>
                        <p className="text-sm font-medium">Name</p>
                        <p className="text-sm text-muted-foreground">{newKey.key_name}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Created</p>
                        <p className="text-sm text-muted-foreground">{formatDate(newKey.created_at)}</p>
                      </div>
                    </div>

                    <Button
                      className="w-full"
                      onClick={() => setIsDialogOpen(false)}
                    >
                      Done
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleCreate} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="key_name">Key Name *</Label>
                      <Input
                        id="key_name"
                        placeholder="e.g., Production Server, External System"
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
                      <p className="text-sm text-muted-foreground">
                        Leave empty for no expiration
                      </p>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Generate Key</Button>
                    </div>
                  </form>
                )}
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center py-8 text-muted-foreground">Loading API keys...</p>
            ) : keys.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">
                No API keys found. Generate your first key to get started.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>API Key</TableHead>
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
                              onClick={() => copyToClipboard(key.api_key)}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                          </div>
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
            <div>
              <h3 className="text-lg font-semibold mb-2">Quick Start</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Generate an API key in the "API Keys" tab</li>
                <li>Copy the generated API key (it won't be shown again!)</li>
                <li>Use the API key in your requests via the X-API-Key header</li>
                <li>Send production data to the endpoint</li>
              </ol>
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
              <h3 className="text-lg font-semibold mb-2">Authentication</h3>
              <p className="text-sm text-muted-foreground mb-2">Include your API key in the request header:</p>
              <div className="bg-muted p-4 rounded-lg">
                <code className="text-sm">X-API-Key: your-api-key-here</code>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Example Request (cURL)</h3>
              <div className="bg-muted p-4 rounded-lg overflow-x-auto">
                <pre className="text-sm">
{`curl -X POST ${window.location.origin}/api/production-data \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: your-api-key" \\
  -d '{
    "plant_name": "Hydroelectric Plant 1",
    "power_output_mw": 12.5,
    "water_flow_m3s": 2.3,
    "efficiency": 85.5,
    "temperature_c": 18.2
  }'`}
                </pre>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Request Body Fields</h3>
              <div className="space-y-3">
                <div>
                  <code className="text-sm font-semibold">plant_name</code> <span className="text-sm text-muted-foreground">(optional)</span>
                  <p className="text-sm text-muted-foreground mt-1">Name of the power plant. If not provided, data will be saved to the first operational plant.</p>
                </div>
                <div>
                  <code className="text-sm font-semibold">power_output_mw</code> <span className="text-sm text-destructive">(required)</span>
                  <p className="text-sm text-muted-foreground mt-1">Power output in megawatts (MW). Example: 12.5</p>
                </div>
                <div>
                  <code className="text-sm font-semibold">water_flow_m3s</code> <span className="text-sm text-muted-foreground">(optional)</span>
                  <p className="text-sm text-muted-foreground mt-1">Water flow in cubic meters per second (m³/s). Example: 2.3</p>
                </div>
                <div>
                  <code className="text-sm font-semibold">efficiency</code> <span className="text-sm text-muted-foreground">(optional)</span>
                  <p className="text-sm text-muted-foreground mt-1">Efficiency percentage (0-100). Example: 85.5</p>
                </div>
                <div>
                  <code className="text-sm font-semibold">temperature_c</code> <span className="text-sm text-muted-foreground">(optional)</span>
                  <p className="text-sm text-muted-foreground mt-1">Temperature in Celsius. Example: 18.2</p>
                </div>
                <div>
                  <code className="text-sm font-semibold">timestamp</code> <span className="text-sm text-muted-foreground">(optional)</span>
                  <p className="text-sm text-muted-foreground mt-1">ISO 8601 timestamp. Defaults to current time if not provided.</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Response Examples</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-semibold mb-2">Success (200)</p>
                  <div className="bg-muted p-4 rounded-lg">
                    <pre className="text-sm">
{`{
  "success": true,
  "message": "Production data saved successfully",
  "data": {
    "log_id": "uuid-here",
    "plant_id": "uuid-here",
    "timestamp": "2025-11-21T10:30:00Z"
  }
}`}
                    </pre>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold mb-2">Error (400/401/404)</p>
                  <div className="bg-muted p-4 rounded-lg">
                    <pre className="text-sm">
{`{
  "success": false,
  "error": "Error message here"
}`}
                    </pre>
                  </div>
                </div>
              </div>
            </div>

            <Alert>
              <AlertTriangle className="w-4 h-4" />
              <AlertDescription className="text-sm">
                <strong>Security:</strong> Keep your API keys secure. Never share them publicly or commit them to version control. 
                Rotate keys regularly and revoke unused keys immediately.
              </AlertDescription>
            </Alert>

            <div>
              <h3 className="text-lg font-semibold mb-2">Full Documentation</h3>
              <p className="text-sm text-muted-foreground">
                For complete API documentation including batch uploads, Python/JavaScript examples, 
                and advanced features, see <code>API_DOCUMENTATION.md</code> in the project root.
              </p>
            </div>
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
              <div className="space-y-2">
                <Label htmlFor="test_api_key">API Key *</Label>
                <Input
                  id="test_api_key"
                  type="password"
                  placeholder="sk_..."
                  value={testData.api_key}
                  onChange={(e) => setTestData({ ...testData, api_key: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="test_plant_name">Plant Name</Label>
                  <Input
                    id="test_plant_name"
                    value={testData.plant_name}
                    onChange={(e) => setTestData({ ...testData, plant_name: e.target.value })}
                  />
                </div>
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
              </div>

              <div className="grid grid-cols-3 gap-4">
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
